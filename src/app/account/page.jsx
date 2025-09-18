// app/profile/page.js
'use client';

import React, { useState, useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import RouteGuard from '@/components/RouteGuard';
import ColorInit from "@/helper/ColorInit";
import Preloader from "@/helper/Preloader";
import ScrollToTopInit from "@/helper/ScrollToTopInit";
import HeaderOne from "@/components/HeaderOne";

export default function Account() {
  const { user, updateUser, logout } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    province: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address_line1: user.address_line1 || '',
        address_line2: user.address_line2 || '',
        city: user.city || '',
        province: user.province || ''
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    const result = await updateUser(formData);
    
    if (result.success) {
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setIsEditing(false);
    } else {
      setMessage({ type: 'error', text: result.error });
    }
    
    setLoading(false);
  };

  return (
    <RouteGuard requireAuth={true}>

         {/* Preloader */}
      <Preloader />

      {/* ScrollToTop */}
      <ScrollToTopInit color='#299E60' />

      {/* ColorInit */}
      <ColorInit color={false} />

      {/* HeaderOne */}
       <HeaderOne /> 
      <div className="container py-80">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6">
            <div className="card shadow rounded-16">
              <div className="card-body p-40">
                <div className="d-flex justify-content-between align-items-center mb-32">
                  <h2 className="mb-0">Profile</h2>
                  {!isEditing && (
                    <button 
                      onClick={() => setIsEditing(true)}
                      className="btn btn-outline-primary rounded-pill py-8 px-24"
                    >
                      Edit Profile
                    </button>
                  )}
                </div>
                
                {message.text && (
                  <div className={`alert alert-${message.type === 'success' ? 'success' : 'danger'} mb-24`}>
                    {message.text}
                  </div>
                )}
                
                {isEditing ? (
                  <form onSubmit={handleSubmit}>
                    <div className="mb-24">
                      <label className="form-label fw-semibold">Name</label>
                      <input
                        type="text"
                        className="form-control"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    
                    <div className="mb-24">
                      <label className="form-label fw-semibold">Email</label>
                      <input
                        type="email"
                        className="form-control"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        disabled
                      />
                      <small className="text-muted">Email cannot be changed</small>
                    </div>
                    
                    <div className="mb-24">
                      <label className="form-label fw-semibold">Phone</label>
                      <input
                        type="tel"
                        className="form-control"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                      />
                    </div>
                    
                    <div className="mb-24">
                      <label className="form-label fw-semibold">Address Line 1</label>
                      <input
                        type="text"
                        className="form-control"
                        name="address_line1"
                        value={formData.address_line1}
                        onChange={handleChange}
                      />
                    </div>
                    
                    <div className="mb-24">
                      <label className="form-label fw-semibold">Address Line 2</label>
                      <input
                        type="text"
                        className="form-control"
                        name="address_line2"
                        value={formData.address_line2}
                        onChange={handleChange}
                      />
                    </div>
                    
                    <div className="row mb-24">
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">City</label>
                        <input
                          type="text"
                          className="form-control"
                          name="city"
                          value={formData.city}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Province</label>
                        <input
                          type="text"
                          className="form-control"
                          name="province"
                          value={formData.province}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                    
                    <div className="d-flex gap-16">
                      <button 
                        type="submit" 
                        className="btn btn-primary rounded-pill py-12 px-32"
                        disabled={loading}
                      >
                        {loading ? 'Updating...' : 'Save Changes'}
                      </button>
                      <button 
                        type="button" 
                        className="btn btn-outline-secondary rounded-pill py-12 px-32"
                        onClick={() => setIsEditing(false)}
                        disabled={loading}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="mb-24">
                      <label className="form-label fw-semibold">Username</label>
                      <p className="form-control-static">{user?.name}</p>
                    </div>
                    
                    <div className="mb-24">
                      <label className="form-label fw-semibold">Email</label>
                      <p className="form-control-static">{user?.email}</p>
                    </div>
                    
                    <div className="mb-24">
                      <label className="form-label fw-semibold">Phone</label>
                      <p className="form-control-static">{user?.phone || 'Not provided'}</p>
                    </div>
                    
                    <div className="mb-24">
                      <label className="form-label fw-semibold">Address</label>
                      <p className="form-control-static">
                        {user?.address_line1 && (
                          <>
                            {user.address_line1}
                            {user.address_line2 && <>, {user.address_line2}</>}
                            {user.city && <>, {user.city}</>}
                            {user.province && <>, {user.province}</>}
                          </>
                        )}
                        {!user?.address_line1 && 'Not provided'}
                      </p>
                    </div>
                    
                    <div className="mb-32">
                      <label className="form-label fw-semibold">Member Since</label>
                      <p className="form-control-static">
                        {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                  </>
                )}
                
                {!isEditing && (
                  <button 
                    onClick={logout}
                    className="btn btn-outline-danger w-100 rounded-pill py-12 mt-24"
                  >
                    Logout
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </RouteGuard>
  );
}