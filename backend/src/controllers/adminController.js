import User from "../models/User.js";
import Category from "../models/Category.js";
import Quiz from "../models/Quiz.js";
import Batch from "../models/Batch.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const users = asyncHandler(async (req, res) => {
  res.json({ users: await User.find().select("-password").sort("-createdAt") });
});

export const approveTeacher = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true }).select("-password");
  res.json({ user });
});

export const createCategory = asyncHandler(async (req, res) => {
  res.status(201).json({ category: await Category.create(req.body) });
});

export const categories = asyncHandler(async (req, res) => {
  res.json({ categories: await Category.find().sort("name") });
});

export const adminQuizzes = asyncHandler(async (req, res) => {
  res.json({ quizzes: await Quiz.find().populate("category", "name").populate("createdBy", "name") });
});

export const createBatch = asyncHandler(async (req, res) => {
  res.status(201).json({ batch: await Batch.create({ ...req.body, institute: req.user._id }) });
});

export const batches = asyncHandler(async (req, res) => {
  const filter = req.user.role === "institute" ? { institute: req.user._id } : {};
  res.json({ batches: await Batch.find(filter).populate("students teachers assignedQuizzes", "name title email") });
});
