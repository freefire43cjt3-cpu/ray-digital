import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import "./Testimonials.css";

function Testimonials() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTestimonials = async () => {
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

    fetchTestimonials();
  }, []);

  return (
    <section className="testimonials-section" id="testimonials">
      <div className="testimonials-container">

        <div className="testimonials-heading">
          <span className="testimonials-eyebrow">
            CLIENT FEEDBACK
          </span>

          <h2>
            What Our Clients <span>Say.</span>
          </h2>

          <p>
            Every project is an opportunity to create something meaningful.
            Here's what our clients have to say.
          </p>
        </div>

        {loading ? (
          <div className="testimonials-message">
            Loading client reviews...
          </div>
        ) : error ? (
          <div className="testimonials-message">
            {error}
          </div>
        ) : reviews.length === 0 ? (
          <div className="testimonials-empty">
            <div className="empty-icon">✦</div>
            <h3>Client reviews are coming soon.</h3>
            <p>
              We're looking forward to sharing feedback from
              businesses we've worked with.
            </p>
          </div>
        ) : (
          <div className="testimonials-grid">
            {reviews.map((item) => (
              <article className="testimonial-card" key={item.id}>
                <div className="testimonial-stars">
                  {"★".repeat(
                    Math.min(5, Math.max(0, item.rating || 0))
                  )}
                  <span>{"☆".repeat(
                    5 - Math.min(5, Math.max(0, item.rating || 0))
                  )}</span>
                </div>

                <p className="testimonial-review">
                  “{item.review}”
                </p>

                <div className="testimonial-divider" />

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
}

export default Testimonials;