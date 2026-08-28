import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, getDocs, query, where } from 'firebase/firestore';
import './ReviewModal.css';
import { sanitizeInput } from '../utils/sanitize';

const ReviewModal = ({ product, onClose }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form state
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const q = query(
          collection(db, 'reviews'), 
          where('productId', '==', product.id)
        );
        const snapshot = await getDocs(q);
        const fetchedReviews = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        // Ensure newest reviews appear right at the top
        fetchedReviews.sort((a, b) => {
          const dateA = a.created_at?.toDate ? a.created_at.toDate().getTime() : new Date(a.created_at).getTime();
          const dateB = b.created_at?.toDate ? b.created_at.toDate().getTime() : new Date(b.created_at).getTime();
          return dateB - dateA;
        });
        
        setReviews(fetchedReviews);
      } catch (err) {
        console.error("Failed to fetch reviews:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, [product.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const sanitizedName = sanitizeInput(name) || 'Anonymous Craft Lover';
      const sanitizedComment = sanitizeInput(comment);

      const newReview = {
        productId: product.id,
        name: sanitizedName,
        rating: Number(rating),
        comment: sanitizedComment,
        created_at: new Date().toISOString()
      };
      
      await addDoc(collection(db, 'reviews'), newReview);
      
      setReviews(prev => [newReview, ...prev]);
      setName('');
      setComment('');
      setRating(5);
    } catch (err) {
      alert("Uh oh! We couldn't securely save the review. Are you connected to the internet?");
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (count) => {
    return "★★★★★☆☆☆☆☆".substring(5 - count, 10 - count);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>&times;</button>
        
        <h2 className="modal-title">Customer Feedback: {product.name}</h2>
        
        <div className="reviews-layout">
          {/* Write a review engine */}
          <div className="write-review-section">
            <h3>Love this product? Let us know!</h3>
            <form onSubmit={handleSubmit} className="review-form">
              <input 
                type="text" 
                placeholder="What is your name? (Optional)" 
                value={name}
                onChange={e => setName(e.target.value)}
              />
              <div className="rating-select">
                <label>Overall Rating:</label>
                <select value={rating} onChange={e => setRating(e.target.value)}>
                  <option value="5">★★★★★ Outstanding</option>
                  <option value="4">★★★★☆ Great</option>
                  <option value="3">★★★☆☆ It was okay</option>
                  <option value="2">★★☆☆☆ Disappointing</option>
                  <option value="1">★☆☆☆☆ Not good</option>
                </select>
              </div>
              <textarea 
                placeholder="Talk about the craftsmanship, the quality, or how fast it was delivered!" 
                value={comment}
                onChange={e => setComment(e.target.value)}
                required
                rows="4"
              />
              <button type="submit" disabled={submitting}>
                {submitting ? 'Pushing to database...' : 'Publish Public Review'}
              </button>
            </form>
          </div>

          {/* Social Proof Feed */}
          <div className="read-reviews-section">
            <h3>Latest Reviews</h3>
            {loading ? (
              <p className="loading-txt">Connecting to the live database...</p>
            ) : reviews.length === 0 ? (
              <p className="empty-txt">This item is completely brand new! Be the first to leave a review.</p>
            ) : (
              <div className="reviews-list">
                {reviews.map((rev, i) => (
                  <div key={i} className="review-card">
                    <div className="review-header">
                      <strong>{rev.name}</strong>
                      <span className="review-stars">{renderStars(rev.rating)}</span>
                    </div>
                    <p className="review-comment">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;
