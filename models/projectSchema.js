import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
  },
  gitRepoLink: {
    type: String
  },
  liveLink: {
    type: String,
  },
  deployed: {
    type: String,
  },
  date: {
    type: String,
  },
  technologies: {
    type: String,
  },
  image: {
    public_id: {
      type: String,
      required: true
    },
    url: {
      type: String,
      required: true,
    },
  },

  
});

export const Project = mongoose.model("Project", projectSchema);