// src/pages/BookAppointment.jsx — Book a new appointment

import { useState, useEffect } from 'react';
import bookingService from '../services/booking.service';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { FiCalendar, FiClock, FiFileText, FiCheckCircle } from 'react-icons/fi';

const SERVICES = [
    'General Consultation', 'Follow-up Visit', 'Specialist Consultation',
    'Diagnostic Test', 'Therapy Session', 'Wellness Check',
];

const BookAppointment = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [date, setDate] = useState('');
    const [slots, setSlots] = useState([]);
    const [selectedTime, setSelectedTime] = useState('');
    const [service, setService] = useState('');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);
    const [slotsLoading, setSlotsLoading] = useState(false);

    // Get minimum bookable date (tomorrow)
    const minDate = (() => {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        return d.toISOString().split('T')[0];
    })();

    // Fetch slots when date changes
    useEffect(() => {
        if (!date) return;
        const fetchSlots = async () => {
            setSlotsLoading(true);
            try {
                const { data } = await bookingService.getAvailableSlots(date);
                setSlots(data.data);
            } catch {
                setSlots([]);
                toast.error('Failed to load available slots');
            } finally {
                setSlotsLoading(false);
            }
        };
        fetchSlots();
        setSelectedTime('');
    }, [date]);

    const handleSubmit = async () => {
        if (!date || !selectedTime || !service) {
            return toast.error('Please complete all steps');
        }
        setLoading(true);
        try {
            await bookingService.createBooking({ date, time: selectedTime, service, notes });
            toast.success('Appointment booked! 🎉');
            navigate('/my-bookings');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Booking failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">
            <h1 className="page-title"><FiCalendar /> Book Appointment</h1>

            {/* Progress Steps */}
            <div className="booking-steps">
                {['Select Date', 'Choose Time', 'Service & Notes', 'Confirm'].map((label, idx) => (
                    <div key={label} className={`step ${step >= idx + 1 ? 'active' : ''} ${step > idx + 1 ? 'done' : ''}`}>
                        <div className="step-circle">{step > idx + 1 ? <FiCheckCircle /> : idx + 1}</div>
                        <span className="step-label">{label}</span>
                    </div>
                ))}
            </div>

            <div className="booking-form glass-card">
                {/* Step 1: Date */}
                {step === 1 && (
                    <div className="step-content">
                        <h2><FiCalendar /> Select Date</h2>
                        <input
                            type="date"
                            className="date-input"
                            min={minDate}
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                        />
                        <button
                            className="btn btn-primary"
                            disabled={!date}
                            onClick={() => setStep(2)}
                        >
                            Next →
                        </button>
                    </div>
                )}

                {/* Step 2: Time Slot */}
                {step === 2 && (
                    <div className="step-content">
                        <h2><FiClock /> Choose Time Slot</h2>
                        <p className="subtitle">Available slots for {new Date(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                        {slotsLoading ? (
                            <div className="spinner" style={{ margin: '2rem auto' }} />
                        ) : slots.length === 0 ? (
                            <div className="empty-state">
                                <p>No available slots for this date</p>
                                <button className="btn btn-outline" onClick={() => setStep(1)}>← Choose another date</button>
                            </div>
                        ) : (
                            <>
                                <div className="slots-grid">
                                    {slots.map((s) => (
                                        <button
                                            key={s._id || s.time}
                                            className={`slot-btn ${selectedTime === s.time ? 'selected' : ''}`}
                                            onClick={() => setSelectedTime(s.time)}
                                        >
                                            {s.time}
                                        </button>
                                    ))}
                                </div>
                                <div className="step-actions">
                                    <button className="btn btn-outline" onClick={() => setStep(1)}>← Back</button>
                                    <button className="btn btn-primary" disabled={!selectedTime} onClick={() => setStep(3)}>
                                        Next →
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* Step 3: Service & Notes */}
                {step === 3 && (
                    <div className="step-content">
                        <h2><FiFileText /> Service & Notes</h2>
                        <div className="services-grid">
                            {SERVICES.map((s) => (
                                <button
                                    key={s}
                                    className={`service-btn ${service === s ? 'selected' : ''}`}
                                    onClick={() => setService(s)}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                        <textarea
                            className="notes-textarea"
                            placeholder="Any additional notes (optional)"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            maxLength={500}
                        />
                        <div className="step-actions">
                            <button className="btn btn-outline" onClick={() => setStep(2)}>← Back</button>
                            <button className="btn btn-primary" disabled={!service} onClick={() => setStep(4)}>
                                Next →
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 4: Confirmation */}
                {step === 4 && (
                    <div className="step-content">
                        <h2><FiCheckCircle /> Confirm Booking</h2>
                        <div className="confirm-details">
                            <div className="detail-row">
                                <span className="detail-label">Date</span>
                                <span className="detail-value">
                                    {new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                </span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Time</span>
                                <span className="detail-value">{selectedTime}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Service</span>
                                <span className="detail-value">{service}</span>
                            </div>
                            {notes && (
                                <div className="detail-row">
                                    <span className="detail-label">Notes</span>
                                    <span className="detail-value">{notes}</span>
                                </div>
                            )}
                        </div>
                        <div className="step-actions">
                            <button className="btn btn-outline" onClick={() => setStep(3)}>← Back</button>
                            <button className="btn btn-primary" disabled={loading} onClick={handleSubmit}>
                                {loading ? <span className="spinner-sm" /> : '✓ Confirm Booking'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BookAppointment;
