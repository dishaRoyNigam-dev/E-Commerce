import mongoose from 'mongoose';

const webhookSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true, index: true },
    type: String,
    processedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('WebhookEvent', webhookSchema);