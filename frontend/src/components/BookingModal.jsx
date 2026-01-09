import React, { useState } from 'react';
import { API } from '../services/api';
import './BookingModal.css';

const BookingModal = ({ mentor, onClose }) => {
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [type, setType] = useState('one-on-one');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const sessionDate = new Date(`${date}T${time}`);

            // Simple validation
            if (sessionDate < new Date()) {
                alert("Please select a future slot.");
                setLoading(false);
                return;
            }

            const payload = {
                mentorId: mentor.user._id, // User ID of mentor
                sessionType: type,
                sessionDate: sessionDate.toISOString(),
                durationMinutes: 60, // Default to 1 hour
                price: mentor.pricing_single_session || 0 // Default price
            };

            const res = await API.createSession(payload);
            if (res.success) {
                alert("Session request sent!");
                onClose();
            } else {
                alert(res.message || "Booking failed");
            }
        } catch (err) {
            alert("Booking error");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content glass-panel">
                <h3>Book Session with {mentor.user.name}</h3>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Date</label>
                        <input type="date" required value={date} onChange={e => setDate(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label>Time</label>
                        <input type="time" required value={time} onChange={e => setTime(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label>Session Type</label>
                        <select value={type} onChange={e => setType(e.target.value)}>
                            <option value="one-on-one">1:1 Mentorship</option>
                            <option value="mock-interview">Mock Interview</option>
                            <option value="code-review">Code Review</option>
                        </select>
                    </div>

                    <div className="pricing-info">
                        Approx Price: <strong>${mentor.pricing_single_session || 'Free'}</strong>
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Booking...' : 'Confirm Request'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BookingModal;
