import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  senderName: {
    type: String,
    minLength: [3, "Name should be at least 3 characters"],
    required: [true, "Please enter your name"],
  },
  subject: {
    type: String,
  },
  senderEmail: {
    type: String,
    required: [true, "Please enter your email"],
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      "Please enter a valid email"
    ]
  },

  message: {
    type: String,
    required: [true, "Please enter your message"],
    minLength: [10, "Message should be at least 10 characters"],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },



});

export const Message = mongoose.model("Message", messageSchema);
