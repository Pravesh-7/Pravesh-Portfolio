import { createContactMessage } from '../services/contactService.js';

export const submitContact = async (req, res) => {
  const { name, email, subject, message } = req.validated.body;
  const saved = await createContactMessage({ name, email, subject, message });

  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out. Your message has been received.',
    data: {
      message: saved,
    },
  });
};
