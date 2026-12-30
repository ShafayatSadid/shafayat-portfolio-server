// src/types/testimonial.ts
import { ObjectId } from "mongodb";

export type TestimonialStatus = "pending" | "approved";

export interface Testimonial {
  _id?: ObjectId;
  name: string;
  role: string;
  feedback: string;
  rating: number;
  image?: string;
  status: TestimonialStatus;
  createdAt?: Date;
}