import {catchAsyncErrors} from "../middlewares/catchAsyncErrors.js";
import {User} from "../models/userSchema.js";
import ErrorHandler from "../middlewares/error.js";
import {v2 as cloudinary} from "cloudinary";
import { generateToken } from "../utils/jwtToken.js";
import { sendEmail } from "../utils/sendEmail.js";
import crypto from "crypto"


export const register = catchAsyncErrors(async (req, res, next) => {
  if(!req.files || Object.keys(req.files).length === 0) {
    return next(new ErrorHandler("Please upload a profile picture and Resume", 400));
  }

  const {avatar} = req.files;

  const cloudinaryAvatar = await cloudinary.uploader.upload(
    avatar.tempFilePath, 
    {folder: "avatars"}
  );
  if(!cloudinaryAvatar || cloudinaryAvatar.error) {
    console.error("Cloudinary Avatar Upload Error:", cloudinaryAvatar.error || "Unknown error");
  }

  const {resume} = req.files;

  const cloudinaryResume = await cloudinary.uploader.upload(
    resume.tempFilePath, 
    {folder: "resumes"}
  );
  if(!cloudinaryResume || cloudinaryResume.error) {
    console.error("Cloudinary Avatar Upload Error:", cloudinaryAvatar.error || "Unknown error");
  }

  const {
    fullName,
    email,
    phone,
    aboutMe,
    aboutMe2,
    password,
    portfolioURL,
    githubURL,
    linkedinURL,
    instagramURL,
    twitterURL,
    discordURL,
    leetcodeURL,
  } = req.body;

  const user = await User.create({
    fullName,
    email,
    phone,
    aboutMe,
    aboutMe2,
    password,
    portfolioURL,
    githubURL,
    linkedinURL,
    instagramURL,
    twitterURL,
    discordURL,
    leetcodeURL,
    avatar: {
      public_id: cloudinaryAvatar.public_id,
      url: cloudinaryAvatar.secure_url,
    },
    resume: {
      public_id: cloudinaryResume.public_id,
      url: cloudinaryResume.secure_url,
    },
  });

  generateToken(user, "User registered successfully", 201, res);

});

export const login = catchAsyncErrors(async (req, res, next) => {
  const {email, password} = req.body;

  if(!email || !password) {
    return next(new ErrorHandler("Please enter email and password", 400));
  }

  const user = await User.findOne({email}).select("+password");

  if(!user){
    return next(new ErrorHandler("Invalid email or passowrd", 404));
  }

  const isPasswordMatched = await user.comparePassword(password);

  if(!isPasswordMatched){
    return next(new ErrorHandler("Invalid email or passowrd"), 401);
  }

  generateToken(user, "User logged in successfully", 200, res);
});


export const logout = catchAsyncErrors(async (req, res, next) => {
  res.status(200).cookie("token", "", {
    expires: new Date(Date.now()),
    httpOnly: true,
    sameSite: "None",
    secure: true
  }).json({
    success: true,
    message: "Logged out successfully",
  })
});


export const getUser = catchAsyncErrors(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  if(!user) {
    return next(new ErrorHandler("User not found", 404));
  }
  res.status(200).json({
    success: true,
    user,
  });
});

export const updateProfile = catchAsyncErrors(async (req, res, next) => {
  const newUserData = {
    fullName: req.body.fullName,
    email: req.body.email,
    phone: req.body.phone,
    aboutMe: req.body.aboutMe,
    aboutMe2: req.body.aboutMe2,
    portfolioURL: req.body.portfolioURL,
    githubURL: req.body.githubURL,
    linkedinURL: req.body.linkedinURL,
    instagramURL: req.body.instagramURL,
    twitterURL: req.body.twitterURL,
    discordURL: req.body.discordURL,
    leetcodeURL: req.body.leetcodeURL,
  };

  // Handle avatar update
  if(req.files && req.files.avatar) {
    const avatar = req.files.avatar;
    const user = await User.findById(req.user.id);
    const profileImageId = user.avatar.public_id;
    await cloudinary.uploader.destroy(profileImageId);

    const cloudinaryAvatar = await cloudinary.uploader.upload(
      avatar.tempFilePath, 
      {folder: "avatars"}
    );

    newUserData.avatar = {
      public_id: cloudinaryAvatar.public_id,
      url: cloudinaryAvatar.secure_url,
    };
  }

  // Handle resume update
  if(req.files && req.files.resume) {
    const resume = req.files.resume;
    const user = await User.findById(req.user.id);
    const resumeImageId = user.resume.public_id;
    await cloudinary.uploader.destroy(resumeImageId);

    const cloudinaryResume = await cloudinary.uploader.upload(
      resume.tempFilePath, 
      {folder: "resumes"}
    );

    newUserData.resume = {
      public_id: cloudinaryResume.public_id,
      url: cloudinaryResume.secure_url,
    };  
  }

  const user = await User.findByIdAndUpdate(req.user.id, newUserData, {
    new: true,
    runValidators: true,
    useFindAndModify: false,
  });

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    user,
  });
});

export const updatePassword = catchAsyncErrors(async (req, res, next) => {
  const {currentPassword, newPassword, confirmNewPassword} = req.body;
  
  if(!currentPassword || !newPassword || !confirmNewPassword) {
    return next(new ErrorHandler("Please enter all fields", 400));
  }
  const user = await User.findById(req.user.id).select("+password");

  const isPasswordMatched = await user.comparePassword(currentPassword);
  if(!isPasswordMatched) {
    return next(new ErrorHandler("Current password is incorrect", 400));
  }
  if(newPassword !== confirmNewPassword) {
    return next(new ErrorHandler("New password and confirm new password do not match", 400));
  }

  user.password = newPassword;
  await user.save();
  res.status(200).json({
    success: true,
    message: "Password updated successfully",
  });
});

export const getUserForPortfolio = catchAsyncErrors(async(req, res, next) => {
  const id = "69919f94295a29c4c9cf4eca";  
  const user = await User.findById(id);

  res.status(200).json({
    success: true,
    user,
  });

});


// forgot password
export const forgotPassword = catchAsyncErrors(async(req, res, next) => {
  const user = await User.findOne({email: req.body.email});
  if(!user) {
    return next(new ErrorHandler("User not found", 404));
  }
  const resetToken = user.getResetPasswordToken();
  await user.save({validateBeforeSave: false});
  const resetPasswordUrl = `${process.env.DASHBOARD_URL}/password/reset/${resetToken}`;
  const message = `Your Rest Passord Token is: \n \n${resetPasswordUrl} \n \n if you have not requested for this ignore this.`;

  // sending email
  try{
    await sendEmail({
      email: user.email,
      subject: "Personal Portfolio Dashboard Password Recovery",
      message,
    });

    res.status(201).json({
      success: true,
      message: `Email send to ${user.email} successfully`,
    });

  } catch(error) {
    user.resetPasswordExpire = undefined;
    user.resetPasswordToken = undefined;
    await user.save({ validateBeforeSave: false });
    return next(new ErrorHandler(error.message, 500));

  }
  
});

// reset password
export const resetPassword = catchAsyncErrors(async(req, res, next) => {
  const {token} = req.params;
  const resetPasswordToken = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: {$gt : Date.now()},
  });

  if(!user) {
    return next(new ErrorHandler("Reset password token is invalid or has been expired", 400));

  }

  if(req.body.newPassword !== req.body.confirmNewPassword){
    return next(new ErrorHandler("NewPassword and ConfirmNewPassword do not match."));
  }

  user.password = req.body.newPassword;
  user.resetPasswordExpire = undefined;
  user.resetPasswordToken = undefined;

  await user.save();

  generateToken(user, "Password  reset successfully!", 200, res);

});