import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import {SoftwareTool} from "../models/softwareToolsSchema.js"
import ErrorHandler from "../middlewares/error.js";
import {v2 as cloudinary} from "cloudinary"

export const addNewTool = catchAsyncErrors(async(req, res, next) => {
  if(!req.files || Object.keys(req.files).length === 0) {
    return next(new ErrorHandler("Please upload a icon/svg", 400));
  }

  const {icon} = req.files;
  const {name} = req.body;

  if(!name){
    return next(new ErrorHandler("Software/Tool name is required", 400));
  }

  const cloudinaryResponse = await cloudinary.uploader.upload(
    icon.tempFilePath, 
    {folder: "softwareToolIcons"}
  );
  if(!cloudinaryResponse || cloudinaryResponse.error) {
    console.error("Cloudinary software/Tool Upload Error:", cloudinaryResponse.error || "Unknown error");
  }

  const softwareTool = await SoftwareTool.create({
    name,
    icon: {
      public_id: cloudinaryResponse.public_id,
      url: cloudinaryResponse.secure_url,
    },
  });

  res.status(200).json({
    success: true,
    message: "New software/Tool is added!",
    softwareTool,
  })

});

export const deleteTool = catchAsyncErrors(async(req, res, next) => {
  const {id} = req.params;
  const softwareTool = await SoftwareTool.findById(id);

  if(!softwareTool){
    return next(new ErrorHandler("Software/Tool is not found", 404));
  }
  const softwareToolIconId = softwareTool.icon.public_id;
  await cloudinary.uploader.destroy(softwareToolIconId);
  await softwareTool.deleteOne();

  res.status(200).json({
    success: true,
    message: "Software/Tool is deleted successfully!",

  });
  
});

export const getAllTools = catchAsyncErrors(async(req, res, next) => {
  const softwareTools = await SoftwareTool.find();
  res.status(200).json({
    success: true,
    softwareTools,
  })
  
})