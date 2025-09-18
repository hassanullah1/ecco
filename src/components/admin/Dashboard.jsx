'use client';

export default function Dashboard() {
  return (
    <div className="dashboard">
      <div className="row">
        <div className="col-12">
          <div className="page-header">
            <h2>Dashboard</h2>
            <p>Welcome to your admin dashboard</p>
          </div>
        </div>
      </div>
      
      <div className="row">
        <div className="col-md-3 col-sm-6">
          <div className="stat-card">
            <div className="stat-icon">
              <i className="bi bi-cart"></i>
            </div>
            <div className="stat-info">
              <h3>1,254</h3>
              <p>Total Orders</p>
            </div>
          </div>
        </div>
        
        <div className="col-md-3 col-sm-6">
          <div className="stat-card">
            <div className="stat-icon">
              <i className="bi bi-currency-dollar"></i>
            </div>
            <div className="stat-info">
              <h3>$28,550</h3>
              <p>Total Revenue</p>
            </div>
          </div>
        </div>
        
        <div className="col-md-3 col-sm-6">
          <div className="stat-card">
            <div className="stat-icon">
              <i className="bi bi-people"></i>
            </div>
            <div className="stat-info">
              <h3>2,154</h3>
              <p>Total Customers</p>
            </div>
          </div>
        </div>
        
        <div className="col-md-3 col-sm-6">
          <div className="stat-card">
            <div className="stat-icon">
              <i className="bi bi-box"></i>
            </div>
            <div className="stat-info">
              <h3>458</h3>
              <p>Total Products</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}