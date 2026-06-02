import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'db.json');
const EMAIL_LOG_PATH = path.join(__dirname, 'sent_emails.log');

app.use(cors());
app.use(express.json());

// Serve static files from the Vite build directory (dist)
app.use(express.static(path.join(__dirname, 'dist')));

// Initialize JSON database
async function initDb() {
  try {
    await fs.access(DB_PATH);
  } catch (error) {
    // Database file does not exist, initialize it
    const initialData = {
      bookings: [],
      newsletter: [],
      contact: []
    };
    await fs.writeFile(DB_PATH, JSON.stringify(initialData, null, 2));
    console.log('Database initialized successfully at:', DB_PATH);
  }
}

// Read database helper
async function readDb() {
  await initDb();
  const data = await fs.readFile(DB_PATH, 'utf8');
  return JSON.parse(data);
}

// Write database helper
async function writeDb(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}

// --- NODEMAILER & EMAIL LOGGING SETUP ---

let transporter;

async function initMailer() {
  if (transporter) return;
  
  // If SMTP environment variables are defined, connect to the real SMTP server
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true', // false for port 587
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
    console.log(`Nodemailer initialized using custom SMTP: ${process.env.SMTP_HOST}`);
    return;
  }

  // Create ethereal test account for local development fallback
  try {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    console.log('Nodemailer test mailer initialized successfully using Ethereal!');
  } catch (error) {
    console.error('Failed to create Nodemailer test account, falling back to log-only mode:', error);
    // Dummy transporter
    transporter = {
      sendMail: async (mailOptions) => {
        return { messageId: 'dummy-id', previewUrl: null };
      }
    };
  }
}

// Reusable email sender
async function sendMailHelper(to, subject, html) {
  await initMailer();
  
  const mailOptions = {
    from: '"Sample Dental Clinic" <appointments@sampledental.clinic>',
    to,
    subject,
    html
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    const previewUrl = nodemailer.getTestMessageUrl(info);
    
    // Log details to local file
    const logEntry = `
========================================
TIMESTAMP: ${new Date().toISOString()}
TO: ${to}
SUBJECT: ${subject}
PREVIEW URL: ${previewUrl || 'N/A'}
----------------------------------------
${html.replace(/<[^>]*>/g, '').trim().substring(0, 500)}... (HTML body truncated in log)
========================================
\n`;
    await fs.appendFile(EMAIL_LOG_PATH, logEntry, 'utf8');
    
    console.log(`\n✉️ Email sent to: ${to}`);
    console.log(`   Subject: ${subject}`);
    if (previewUrl) {
      console.log(`   Preview link: ${previewUrl}`);
    }
  } catch (err) {
    console.error('Error sending email:', err);
  }
}

// --- EMAIL NOTIFICATION TEMPLATES ---

const ALL_TIME_SLOTS = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];

async function getAvailableSlots(date) {
  const db = await readDb();
  // Find all bookings on the same date that are NOT cancelled
  const bookedTimes = db.bookings
    .filter(b => b.date === date && b.status !== 'cancelled')
    .map(b => b.time);

  // Filter slots that are NOT booked
  let availableSlots = ALL_TIME_SLOTS.filter(slot => !bookedTimes.includes(slot));

  // If date is today, filter out past slots based on local system time
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayLocal = `${yyyy}-${mm}-${dd}`;

  if (date === todayLocal) {
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    availableSlots = availableSlots.filter(slot => {
      const [slotHour, slotMinute] = slot.split(':').map(Number);
      return slotHour > currentHour || (slotHour === currentHour && slotMinute > currentMinute);
    });
  }

  return availableSlots;
}

// Send booking confirmation email
async function sendConfirmationEmail(booking) {
  const html = `
    <div style="font-family: 'DM Sans', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; background-color: #f6f9fa; color: #121e24; border: 1px solid #ccd7db; border-radius: 8px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="font-family: 'EB Garamond', Georgia, serif; font-size: 28px; color: #1e3b47; margin: 0 0 10px 0; font-weight: normal; letter-spacing: -0.02em;">SAMPLE DENTAL CLINIC</h1>
        <p style="font-size: 11px; color: #2a8e9e; text-transform: uppercase; letter-spacing: 0.15em; margin: 0;">Appointment Confirmed</p>
        <div style="width: 40px; height: 1px; background-color: #bfa175; margin: 20px auto 0;"></div>
      </div>
      
      <p style="font-size: 16px; line-height: 1.6; color: #3d5059; margin-bottom: 20px;">Dear ${booking.name},</p>
      
      <p style="font-size: 15px; line-height: 1.6; color: #3d5059; margin-bottom: 30px;">We are pleased to confirm your appointment at Sample Dental Clinic. Our dental team is looking forward to welcoming you.</p>
      
      <div style="background-color: #e6f0f2; border-left: 3px solid #2a8e9e; padding: 20px; margin-bottom: 30px; border-radius: 4px;">
        <h4 style="margin: 0 0 12px 0; font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em; color: #5f5e5b;">Your Session Details</h4>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px; color: #474741;">
          <tr>
            <td style="padding: 6px 0; font-weight: 500;">Treatment:</td>
            <td style="padding: 6px 0;">${booking.treatment}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; font-weight: 500;">Date:</td>
            <td style="padding: 6px 0;">${booking.date}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; font-weight: 500;">Time:</td>
            <td style="padding: 6px 0;">${booking.time}</td>
          </tr>
        </table>
      </div>

      <p style="font-size: 14px; line-height: 1.6; color: #474741; margin-bottom: 40px;">
        If you need to cancel or reschedule, please contact us at least 24 hours prior to your slot.
      </p>

      <div style="text-align: center; font-size: 12px; color: #6f838c; border-top: 1px solid #ccd7db; padding-top: 25px;">
        <p style="margin: 0 0 5px 0;">Sample Dental Clinic • Bang Kho Laem, Bangkok</p>
        <p style="margin: 0;">Scientific precision, patient comfort.</p>
      </div>
    </div>
  `;
  
  await sendMailHelper(booking.email, `Appointment Confirmed - Sample Dental Clinic`, html);
}

// Send rescheduling email with available time slots
async function sendCancellationEmail(booking) {
  const freeSlots = await getAvailableSlots(booking.date);
  
  let slotsHtml = '';
  if (freeSlots.length > 0) {
    slotsHtml = `
      <p style="font-size: 15px; line-height: 1.6; color: #474741; margin-bottom: 15px;">
        The following time slots are still available on <strong>${booking.date}</strong>:
      </p>
      <div style="margin: 20px 0 30px;">
        ${freeSlots.map(slot => `
          <span style="display: inline-block; padding: 8px 16px; margin: 4px; background-color: #faf7f2; border: 1px solid #c8c7be; border-radius: 20px; font-size: 13px; color: #5f5e5b; font-weight: 500;">
            ${slot}
          </span>
        `).join('')}
      </div>
    `;
  } else {
    slotsHtml = `
      <p style="font-size: 15px; line-height: 1.6; color: #474741; margin-bottom: 25px;">
        Unfortunately, there are no remaining slots available on <strong>${booking.date}</strong>. Please reach out to reschedule for a different date.
      </p>
    `;
  }

  const html = `
    <div style="font-family: 'DM Sans', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; background-color: #f6f9fa; color: #121e24; border: 1px solid #ccd7db; border-radius: 8px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="font-family: 'EB Garamond', Georgia, serif; font-size: 28px; color: #1e3b47; margin: 0 0 10px 0; font-weight: normal; letter-spacing: -0.02em;">SAMPLE DENTAL CLINIC</h1>
        <p style="font-size: 11px; color: #2a8e9e; text-transform: uppercase; letter-spacing: 0.15em; margin: 0;">Booking Update Needed</p>
        <div style="width: 40px; height: 1px; background-color: #bfa175; margin: 20px auto 0;"></div>
      </div>
      
      <p style="font-size: 16px; line-height: 1.6; color: #3d5059; margin-bottom: 20px;">Dear ${booking.name},</p>
      
      <p style="font-size: 15px; line-height: 1.6; color: #3d5059; margin-bottom: 20px;">
        Thank you for choosing Sample Dental Clinic. We received your booking request for <strong>${booking.treatment}</strong>.
      </p>
      
      <p style="font-size: 15px; line-height: 1.6; color: #2a8e9e; margin-bottom: 25px; font-weight: 500;">
        We regret to inform you that your requested time slot of <strong>${booking.time}</strong> on <strong>${booking.date}</strong> is no longer available.
      </p>

      ${slotsHtml}

      <p style="font-size: 15px; line-height: 1.6; color: #474741; margin-bottom: 30px;">
        Please reply directly to this email or make a new booking with one of the available times above. We apologize for the inconvenience and look forward to seeing you.
      </p>

      <div style="text-align: center; font-size: 12px; color: #6f838c; border-top: 1px solid #ccd7db; padding-top: 25px;">
        <p style="margin: 0 0 5px 0;">Sample Dental Clinic • Bang Kho Laem, Bangkok</p>
        <p style="margin: 0;">Scientific precision, patient comfort.</p>
      </div>
    </div>
  `;
  
  await sendMailHelper(booking.email, `Booking Update - Rescheduling Required`, html);
}

// --- BOOKINGS API ---

app.get('/api/available-slots', async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ error: 'Date parameter is required' });
    }
    const slots = await getAvailableSlots(date);
    res.json({ date, slots });
  } catch (error) {
    console.error('Error fetching available slots:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/api/bookings', async (req, res) => {
  try {
    const { name, email, phone, treatment, date, time } = req.body;
    
    if (!name || !email || !phone || !treatment || !date || !time) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const db = await readDb();
    const newBooking = {
      id: Date.now().toString(),
      name,
      email,
      phone,
      treatment,
      date,
      time,
      status: 'pending', // pending, confirmed, cancelled
      createdAt: new Date().toISOString()
    };

    db.bookings.push(newBooking);
    await writeDb(db);

    res.status(201).json(newBooking);
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/api/bookings', async (req, res) => {
  try {
    const db = await readDb();
    // Return sorted newest first
    const sortedBookings = [...db.bookings].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(sortedBookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Update booking status endpoint for admin
app.patch('/api/bookings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // confirmed, cancelled, pending

    if (!['confirmed', 'cancelled', 'pending'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const db = await readDb();
    const booking = db.bookings.find(b => b.id === id);

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    booking.status = status;
    await writeDb(db);

    // Trigger emails and await completion
    if (status === 'confirmed') {
      try {
        await sendConfirmationEmail(booking);
      } catch (err) {
        console.error('Error in sendConfirmationEmail:', err);
      }
    } else if (status === 'cancelled') {
      try {
        await sendCancellationEmail(booking);
      } catch (err) {
        console.error('Error in sendCancellationEmail:', err);
      }
    }

    res.json(booking);
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// --- NEWSLETTER API ---

app.post('/api/newsletter', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const db = await readDb();
    
    // Check if already subscribed
    if (db.newsletter.some(n => n.email.toLowerCase() === email.toLowerCase())) {
      return res.status(200).json({ message: 'Email already subscribed' });
    }

    const newSubscription = {
      id: Date.now().toString(),
      email,
      subscribedAt: new Date().toISOString()
    };

    db.newsletter.push(newSubscription);
    await writeDb(db);

    res.status(201).json({ message: 'Subscription successful', subscription: newSubscription });
  } catch (error) {
    console.error('Error subscribing to newsletter:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/api/newsletter', async (req, res) => {
  try {
    const db = await readDb();
    res.json(db.newsletter);
  } catch (error) {
    console.error('Error fetching newsletter subscribers:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// --- CONTACT API ---

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email and message are required' });
    }

    const db = await readDb();
    const newContact = {
      id: Date.now().toString(),
      name,
      email,
      subject: subject || 'General Inquiry',
      message,
      createdAt: new Date().toISOString()
    };

    db.contact.push(newContact);
    await writeDb(db);

    res.status(201).json(newContact);
  } catch (error) {
    console.error('Error saving contact message:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/api/contact', async (req, res) => {
  try {
    const db = await readDb();
    const sortedContacts = [...db.contact].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(sortedContacts);
  } catch (error) {
    console.error('Error fetching contact messages:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Start Server
app.listen(PORT, async () => {
  await initDb();
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
