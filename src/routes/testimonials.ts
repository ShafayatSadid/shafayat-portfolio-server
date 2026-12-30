// src/routes/testimonials.ts
import { Router, Request, Response } from "express";
import { ObjectId } from "mongodb";
import { connectToDatabase } from "../db/mongodb.js";
import { Testimonial } from "../types/testimonial.js";
import { verifyAdmin } from "../middleware/auth.js";

const router = Router();

// ১. GET — শুধু approved (public)
router.get("/", async (req: Request, res: Response) => {
  const { db } = await connectToDatabase();
  const testimonials = await db
    .collection<Testimonial>("testimonials")
    .find({ status: "approved" })
    .sort({ createdAt: -1 })
    .toArray();
  res.status(200).json(testimonials);
});

// ২. GET /admin — সব (admin)
router.get("/admin", verifyAdmin, async (req: Request, res: Response) => {
  const { db } = await connectToDatabase();
  const testimonials = await db
    .collection<Testimonial>("testimonials")
    .find()
    .sort({ createdAt: -1 })
    .toArray();
  res.status(200).json(testimonials);
});

// ৩. POST — public review (status সবসময় pending)
router.post("/", async (req: Request, res: Response) => {
  const { db } = await connectToDatabase();
  const body = req.body as Partial<Testimonial>;

  if (!body.name?.trim() || !body.role?.trim() || !body.feedback?.trim() || !body.rating) {
    res.status(400).json({ error: "All required fields must be provided" });
    return;
  }

  const newTestimonial: Testimonial = {
    name: body.name.trim(),
    role: body.role.trim(),
    feedback: body.feedback.trim(),
    rating: Math.min(5, Math.max(1, Number(body.rating))),
    image: body.image || undefined,
    status: "pending",
    createdAt: new Date(),
  };

  const result = await db.collection<Testimonial>("testimonials").insertOne(newTestimonial);
  res.status(201).json({ ...newTestimonial, _id: result.insertedId });
});

// ৪. PATCH /:id/approve — admin
router.patch("/:id/approve", verifyAdmin, async (req: Request<{ id: string }>, res: Response) => {
  const { db } = await connectToDatabase();
  const id = req.params.id;
  if (!ObjectId.isValid(id)) { res.status(400).json({ error: "Invalid ObjectId" }); return; }

  const result = await db
    .collection<Testimonial>("testimonials")
    .updateOne({ _id: new ObjectId(id) }, { $set: { status: "approved" } });
  res.status(200).json({ message: "Approved", modifiedCount: result.modifiedCount });
});

// ৫. DELETE /:id — admin
router.delete("/:id", verifyAdmin, async (req: Request<{ id: string }>, res: Response) => {
  const { db } = await connectToDatabase();
  const id = req.params.id;
  if (!ObjectId.isValid(id)) { res.status(400).json({ error: "Invalid ObjectId" }); return; }

  const result = await db
    .collection<Testimonial>("testimonials")
    .deleteOne({ _id: new ObjectId(id) });
  res.status(200).json({ message: "Deleted", deletedCount: result.deletedCount });
});

export default router;