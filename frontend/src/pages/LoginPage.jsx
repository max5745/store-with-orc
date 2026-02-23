import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, Shield, User, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './LoginPage.css';

const LoginPage = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [phone, setPhone] = useState('');
    const [role, setRole] = useState('user');
    const [loading, setLoading] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!phone.trim()) return;
        setLoading(true);
        setTimeout(() => {
            login(phone, role);
            navigate(role === 'admin' ? '/admin/dashboard' : '/');
        }, 600);
    };

    return (
        <div className="login-page">
            <div className="login-bg">
                <div className="login-orb login-orb-1" />
                <div className="login-orb login-orb-2" />
            </div>
            <div className="login-card glass">
                {/* Logo */}
                <div className="login-logo">
                    <div className="login-logo-icon"><Zap size={22} fill="currentColor" /></div>
                    <span>Chambot</span>
                </div>
                <h2 className="login-title">ยินดีต้อนรับ!</h2>
                <p className="login-subtitle">เข้าสู่ระบบด้วยเบอร์โทรศัพท์</p>

                <form onSubmit={handleSubmit} className="login-form">
                    {/* Phone */}
                    <div className="input-group">
                        <label className="input-label">เบอร์โทรศัพท์</label>
                        <div className="login-input-wrap">
                            <Phone size={16} className="login-input-icon" />
                            <input
                                type="tel"
                                className="input-field login-input"
                                placeholder="08X-XXX-XXXX"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {/* Role Toggle */}
                    <div className="input-group">
                        <label className="input-label">เข้าสู่ระบบในฐานะ</label>
                        <div className="role-toggle">
                            <button
                                type="button"
                                className={`role-btn ${role === 'user' ? 'active' : ''}`}
                                onClick={() => setRole('user')}
                            >
                                <User size={16} /> ลูกค้า
                            </button>
                            <button
                                type="button"
                                className={`role-btn ${role === 'admin' ? 'active' : ''}`}
                                onClick={() => setRole('admin')}
                            >
                                <Shield size={16} /> ผู้ดูแล
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                        {loading ? <div className="spinner" style={{ width: 20, height: 20 }} /> : 'เข้าสู่ระบบ'}
                    </button>
                </form>

                <p className="login-note">
                    ระบบนี้ใช้เบอร์โทรสำหรับยืนยันตัวตน ไม่ต้องใช้รหัสผ่าน
                </p>
            </div>
        </div>
    );
};

export default LoginPage;
