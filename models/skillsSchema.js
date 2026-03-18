import mongoose from "mongoose";

const skillsSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  skills: [
    {
      name: {
        type: String,
        required: true,
        trim: true,
      },
      icon: {
        public_id: {
          type: String,
          required: true
        },
        url: {
          type: String,
          required: true,
        },
      },

      proficiency: {
          type: String,
          required: true,
          enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
          default: "Intermediate",
        }
    }
  ]
  
});

export const Skill = mongoose.model("Skill", skillsSchema);