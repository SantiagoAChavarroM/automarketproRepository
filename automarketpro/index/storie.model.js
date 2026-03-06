// index/storie.model.js

import mongoose from "mongoose";

const storieSchema = new mongoose.Schema(
  {
    event_type: {
      type: String,
      required: true
    },
    auto_id: {
      type: Number,
      default: null
    },
    plate: {
      type: String,
      default: null
    },
    details: {
      type: Object,
      default: {}
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

export const Storie = mongoose.model("storie", storieSchema);