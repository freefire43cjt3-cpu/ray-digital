import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import "./Testimonials.css";

const Testimonials = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReviews = async () => {
      const { data, error } = await supabase
        .from("testimonials")
        .select("id, name, business, project, review, rating, created_at")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Testimonials error:", error);
        setError("We couldn't load client reviews right now.");
      } else {
        setReviews(data || []);
      }

      setLoading(false);
    };

    fetchReviews();
  }, []);

  return (
    <section className="testimonials section" id="testimonials">
      <div className="container">
        <span className="section-label">CLIENT FEEDBACK</span>

        <h2 className="section-title">
          What people say <br />
          <span>about our work.</span>
        </h2>

        {loading ? (
          <div className="testimonials-empty">
            <p>Loading client reviews...</p>
          </div>
        ) : error ? (
          <div className="testimonials-empty">
            <p>{error}</p>
          </div>
        ) : reviews.length === 0 ? (
          <div className="testimonials-empty">
            <p>
              Great partnerships start with great experiences.
              Client reviews will appear here soon.
            </p>
          </div>
        ) : (
          <div className="testimonials-grid">
            {reviews.map((item) => (
              <article className="testimonial-card" key={item.id}>
                <div className="testimonial-stars">
                  {"★".repeat(Math.min(5, Math.max(0, item.rating || 0)))}
                  <span>
                    {"☆".repeat(
                      5 - Math.min(5, Math.max(0, item.rating || 0))
                    )}
                  </span>
                </div>

                <p className="testimonial-review">
                  “{item.review}”
                </p>

                <div className="testimonial-client">
                  <div className="testimonial-avatar">
                    {item.name?.charAt(0)?.toUpperCase() || "C"}
                  </div>

                  <div>
                    <h4>{item.name}</h4>
                    <p>{item.business}</p>
                    <span>{item.project}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Testimonials;