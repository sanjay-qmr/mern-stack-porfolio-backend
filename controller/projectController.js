import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import { Project } from "../models/projectSchema.js";
import ErrorHandler from "../middlewares/error.js";
import { v2 as cloudinary } from "cloudinary";

//  ADD NEW PROJECT
export const addNewProject = catchAsyncErrors(async (req, res, next) => {
  if (!req.files || Object.keys(req.files).length === 0) {
    return next(new ErrorHandler("Project image is required!", 400));
  }
  const { image } = req.files;
  const { title, description, gitRepoLink, liveLink, deployed, date, technologies } = req.body;

  if (!title || !description || !technologies) {
    return next(new ErrorHandler("Please provide all required fields!", 400));
  }

  const cloudinaryResponse = await cloudinary.uploader.upload(image.tempFilePath, {
    folder: "PORTFOLIO_PROJECTS",
  });

  if (!cloudinaryResponse || cloudinaryResponse.error) {
    return next(new ErrorHandler("Cloudinary Upload Failed", 500));
  }

  const project = await Project.create({
    title,
    description,
    gitRepoLink,
    liveLink,
    deployed,
    date,
    technologies,
    image: {
      public_id: cloudinaryResponse.public_id,
      url: cloudinaryResponse.secure_url,
    },
  });

  res.status(201).json({
    success: true,
    message: "New Project Added!",
    project,
  });
});

//  GET ALL PROJECTS
export const getAllProjects = catchAsyncErrors(async (req, res, next) => {
  const projects = await Project.find();
  res.status(200).json({
    success: true,
    projects,
  });
});

//  GET SINGLE PROJECT
export const getSingleProject = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  const project = await Project.findById(id);

  if (!project) {
    return next(new ErrorHandler("Project not found!", 404));
  }

  res.status(200).json({
    success: true,
    project,
  });
});

//  DELETE PROJECT
export const deleteProject = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  const project = await Project.findById(id);

  if (!project) {
    return next(new ErrorHandler("Project not found!", 404));
  }

  // Delete image from Cloudinary first
  const projectImageId = project.image.public_id;
  await cloudinary.uploader.destroy(projectImageId);

  await project.deleteOne();

  res.status(200).json({
    success: true,
    message: "Project Deleted Successfully!",
  });
});

//  UPDATE PROJECT
export const updateProject = catchAsyncErrors(async (req, res, next) => {
  const newProjectData = {
    title: req.body.title,
    description: req.body.description,
    gitRepoLink: req.body.gitRepoLink,
    liveLink: req.body.liveLink,
    deployed: req.body.deployed,
    date: req.body.date,
    technologies: req.body.technologies,
  };

  // If a new image is provided, update it on Cloudinary
  if (req.files && req.files.image) {
    const project = await Project.findById(req.params.id);
    if (!project) {
        return next(new ErrorHandler("Project not found!", 404));
    }
    
    // Delete the old image
    const oldImageId = project.image.public_id;
    await cloudinary.uploader.destroy(oldImageId);

    // Upload the new image
    const newImage = req.files.image;
    const cloudinaryResponse = await cloudinary.uploader.upload(newImage.tempFilePath, {
      folder: "PORTFOLIO_PROJECTS",
    });

    newProjectData.image = {
      public_id: cloudinaryResponse.public_id,
      url: cloudinaryResponse.secure_url,
    };
  }

  const project = await Project.findByIdAndUpdate(req.params.id, newProjectData, {
    new: true,
    runValidators: true,
    useFindAndModify: false,
  });

  res.status(200).json({
    success: true,
    message: "Project Updated!",
    project,
  });
});