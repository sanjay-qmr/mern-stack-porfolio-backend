import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import { Skill } from "../models/skillsSchema.js";
import ErrorHandler from "../middlewares/error.js";
import { v2 as cloudinary } from "cloudinary";

// ADD NEW SKILL
export const addNewSkill = catchAsyncErrors(async (req, res, next) => {
  const { title, name, proficiency } = req.body;

  if (!req.files || !req.files.icon) {
    return next(new ErrorHandler("Skill icon is required", 400));
  }
  const { icon } = req.files;

  if (!title || !name || !proficiency) {
    return next(new ErrorHandler("Please provide all details", 400));
  }

  const cloudinaryResponse = await cloudinary.uploader.upload(icon.tempFilePath, {
    folder: "PORTFOLIO_SKILLS",
  });

  if (!cloudinaryResponse || cloudinaryResponse.error) {
    return next(new ErrorHandler("Cloudinary Upload Failed", 500));
  }

  const newSkillData = {
    name,
    proficiency,
    icon: {
      public_id: cloudinaryResponse.public_id,
      url: cloudinaryResponse.secure_url,
    },
  };

  let skillSection = await Skill.findOne({ title });

  if (skillSection) {
    skillSection.skills.push(newSkillData);
    await skillSection.save();
  } else {
    skillSection = await Skill.create({
      title,
      skills: [newSkillData],
    });
  }

  res.status(201).json({
    success: true,
    message: "Skill Added Successfully",
    skillSection,
  });
});

// GET ALL SKILLS
export const getAllSkills = catchAsyncErrors(async (req, res, next) => {
  const skills = await Skill.find();
  res.status(200).json({
    success: true,
    skills,
  });
});

//  DELETE SKILL
// Note: req.params.id should be the ID of the skill object inside the array
export const deleteSkill = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params; 

  // Find the document that contains the skill with this ID
  const skillSection = await Skill.findOne({ "skills._id": id });

  if (!skillSection) {
    return next(new ErrorHandler("Skill not found", 404));
  }

  // Find the specific skill to delete its icon from Cloudinary
  const skillItem = skillSection.skills.id(id);
  await cloudinary.uploader.destroy(skillItem.icon.public_id);

  // Remove the skill from the array
  skillItem.deleteOne(); 
  
  // If the section is now empty, delete the whole section
  if (skillSection.skills.length === 0) {
    await skillSection.deleteOne();
  } else {
    await skillSection.save();
  }

  res.status(200).json({
    success: true,
    message: "Skill Deleted Successfully",
  });
});

//  UPDATE SKILL PROFICIENCY
export const updateSkill = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  const { proficiency } = req.body;

  const skillSection = await Skill.findOne({ "skills._id": id });

  if (!skillSection) {
    return next(new ErrorHandler("Skill not found", 404));
  }

  const skillItem = skillSection.skills.id(id);
  skillItem.proficiency = proficiency;

  await skillSection.save();

  res.status(200).json({
    success: true,
    message: "Skill Updated Successfully",
    skillSection,
  });
});