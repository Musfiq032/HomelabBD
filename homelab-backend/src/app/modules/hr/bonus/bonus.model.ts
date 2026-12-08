import { Schema, model } from 'mongoose';
import { BonusModel, IBonus } from './bonus.interface';
import { paymentMethod } from './bonus.constant';

const BonusSchema = new Schema<IBonus, BonusModel>(
  {
    bonusId: {
      type: String,
      unique: true,
    },
    employeeId: {
      type: String,
      required: true,
    },
    bonus: { type: String, required: true },
    amount: { type: Number, required: true },
    note: { type: String, trim: true },
    paymentMethod: {
      type: String,
      enum: {
        values: paymentMethod,
        message: 'Payment method can not be `{VALUE}`',
      },
      required: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
  },
);

// Add a compound unique index to prevent duplicate bonus
BonusSchema.index({ employeeId: 1, bonus: 1 }, { unique: true });

BonusSchema.pre<IBonus>('save', async function (next) {
  if (!this.bonusId) {
    const year = new Date().getFullYear().toString().slice(-2); // Get last two digits of the current year

    // Find the last bonus ID for the current year
    const lastBonus = await model('Bonus')
      .findOne({ bonusId: new RegExp(`^${year}`) }) // Match bonusId starting with the current year
      .sort({ bonusId: -1 })
      .exec();

    const lastId = lastBonus?.bonusId?.slice(2) || '000000'; // Extract the numeric part or start with 0
    const nextId = (parseInt(lastId, 10) + 1).toString().padStart(6, '0'); // Increment and pad with leading zeros

    this.bonusId = `${year}${nextId}`; // Combine year and sequence
  }
  next();
});

export const Bonus = model<IBonus, BonusModel>('Bonus', BonusSchema);
