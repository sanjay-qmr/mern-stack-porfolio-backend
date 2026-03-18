import {catchAsyncErrors} from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { Message } from "../models/messageSchema.js";


export const sendMessage = catchAsyncErrors(async (req, res, next) => {
  const { senderName,subject, senderEmail, message } = req.body;
  if (!senderName || !senderEmail || !message) {
    return next(new ErrorHandler("Please fill the full form!", 400));
  }
  const data = await Message.create({
    senderName,
    subject,
    senderEmail,
    message
  });
  res.status(200).json({
    success: true,
    message: "Message sent successfully",
    data,
  });

});

export const getAllMessages = catchAsyncErrors(async(req, res, next) => {
  const messages = await Message.find();
  res.status(200).json({
    success: true,
    message: "Messages fetched successfully",
    messages,
  })
});


// Delete Message -- Admin
export const deleteMessage = catchAsyncErrors(async(req, res, next) => {
  const { id } = req.params;
  const message = await Message.findById(id);
  if(!message) {
    return next(new ErrorHandler("Message not found!", 404));
  }
  await message.deleteOne();
  res.status(200).json({
    success: true,
    message: "Message deleted successfully",
  });
})