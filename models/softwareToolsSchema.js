import mongoose from "mongoose";

const softwareToolsSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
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
});

export const SoftwareTool = mongoose.model("SoftwareTool", softwareToolsSchema);