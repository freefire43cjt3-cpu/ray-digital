import React, { useState } from "react";
import { supabase } from "../supabaseClient";
import "./Review.css";

function Review() {
  const [form, setForm] = useState({
    name: "",
    business: "",
    project: "",
    review: "",
    rating: 5,
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setSuccess(false);

    const { error } = await supabase.from("testimonials").insert([
      {
        name: form.name.trim(),
        business: form.business.trim(),
        project: form.project.trim(),
        review: form.review.trim(),
        rating: Number(form.rating),
        status: "pending",
      },
    ]);

    if (error) {
      console.error("Review submission error:", error);
      setMessage("Your review couldn't be submitted. Please try again.");
    } else {
      setSuccess(true);
      setMessage("Thank you! Your review has been submitted for approval.");
      setForm({
        name: "",
        business: "",
        project: "",
        review: "",
        rating: 5,
      });
    }

    setLoading(false);
  };

  return (
    <main className="review-page">
      <div className="review-container">
        <span className="review-eyebrow">CLIENT FEEDBACK</span>

        <h1>
          Your experience <span>matters.</span>
        </h1>

        <p className="review-intro">
          Thank you for working with RAY DIGITAL.
          Share your experience with us.
        </p>

        <form className="review-form" onSubmit={handleSubmit}>
          <label>Your name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter your name"
            required
          />

          <label>Business name</label>
          <input
            name="business"
            value={form.business}
            onChange={handleChange}
            placeholder="Your business name"
            required
          />

          <label>Project completed</label>
          <input
            name="project"
            value={form.project}
            onChange={handleChange}
            placeholder="e.g. Business website"
            required
          />

          <label>Your rating</label>
          <select
            name="rating"
            value={form.rating}
            onChange={handleChange}
          >
            <option value="5">★★★★★ - Excellent</option>
            <option value="4">★★★★ - Very good</option>
            <option value="3">★★★ - Good</option>
            <option value="2">★★ - Fair</option>
            <option value="1">★ - Needs improvement</option>
          </select>

          <label>Your testimonial</label>
          <textarea
            name="review"
            value={form.review}
            onChange={handleChange}
            placeholder="Tell us about your experience..."
            rows="5"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit your review"}
          </button>

          {message && (
            <p className={success ? "review-success" : "review-error"}>
              {message}
            </p>
          )}
        </form>

        <p className="review-note">
          Reviews are checked before appearing publicly on our website.
        </p>
      </div>
    </main>
  );
}

export default Review;