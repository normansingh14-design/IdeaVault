import { AppError } from "../utils/AppError.js";
import * as Idea from "../models/ideaModel.js";
import { validateIdea } from "../utils/validator.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid idea id", 400);
  }
  return id;
}

export async function getDashboard(req, res) {
  const mine = req.query.mine === "true";
  const ideas = await Idea.findAll({
    search: req.query.search,
    ownerId: mine ? req.userId : undefined,
  });
  const stats = await Idea.getDashboardStats(req.userId);
  res.json({ ideas, stats });
}

export async function getIdeaById(req, res) {
  const idea = await Idea.findById(parseId(req.params.id));
  if (!idea) {
    throw new AppError("Idea not found", 404);
  }
  res.json(idea);
}

export async function createIdea(req, res) {
  const error = validateIdea(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const idea = await Idea.create({
    ownerId: req.userId,
    title: req.body.title.trim(),
    description: req.body.description.trim(),
    category: req.body.category.trim(),
    skills: req.body.skills.map((skill) => skill.trim()).filter(Boolean),
    maxMembers: Number(req.body.maxMembers),
    commitment: req.body.commitment,
  });
  res.status(201).json(idea);
}

async function findEditableIdea(req) {
  const idea = await Idea.findById(parseId(req.params.id));
  if (!idea) {
    throw new AppError("Idea not found", 404);
  }
  if (req.user.role !== "admin" && idea.owner_id !== req.userId) {
    throw new AppError("You can only change your own ideas", 403);
  }
  return idea;
}

export async function updateIdea(req, res) {
  const idea = await findEditableIdea(req);
  const error = validateIdea(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  if (req.body.maxMembers < idea.member_count) {
    throw new AppError("Team size cannot be below the current member count", 400);
  }

  const updated = await Idea.update(idea.id, {
    title: req.body.title.trim(),
    description: req.body.description.trim(),
    category: req.body.category.trim(),
    skills: req.body.skills.map((skill) => skill.trim()),
    maxMembers: req.body.maxMembers,
    commitment: req.body.commitment,
  });
  res.json(updated);
}

export async function deleteIdea(req, res) {
  const idea = await findEditableIdea(req);
  await Idea.remove(idea.id);
  res.json({ message: "Idea deleted" });
}
