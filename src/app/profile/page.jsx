// app/profile/page.js
'use client';

import React from 'react';
import { useUser } from '@/context/UserContext';
import RouteGuard from '@/components/RouteGuard';

export default function ProfilePage() {
  const { user, logout } = useUser();

  const handleLogout = () => {
    logout();
  };

  return (
    <RouteGuard requireAuth={true}>
      <div className="container py-80">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6">
            <div className="card shadow rounded-16">
              <div className="card-body p-40">
                <h2 className="text-center mb-32">Profile</h2>
                
                <div className="mb-24">
                  <label className="form-label fw-semibold">Username</label>
                  <p className="form-control-static">{user?.name}</p>
                </div>
                
                <div className="mb-24">
                  <label className="form-label fw-semibold">Email</label>
                  <p className="form-control-static">{user?.email}</p>
                </div>
                
                <div className="mb-32">
                  <label className="form-label fw-semibold">Member Since</label>
                  <p className="form-control-static">
                    {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                
                <button 
                  onClick={handleLogout}
                  className="btn btn-outline-danger w-100 rounded-pill py-12"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </RouteGuard>
  );
}