import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../Components/axiosInstance';
import { AuthContext } from '../Components/AuthContext';
import './DocumentForm.css';

const DocumentForm = () => {
  const [title, setTitle] = useState('');
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const handleCreate = async (e) => {
    e.preventDefault();
    const token = sessionStorage.getItem('token');

    if (!title.trim()) return;

    try {
      const res = await axios.post(
        '/documents',
        { title, content: '' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate(`/edit/${res.data._id}`);
    } catch (err) {
      console.error(err);
      alert('Failed to create document');
    }
  };

  return (
    <div className="document-form-page">
      <div className="form-container">
        <div className="form-card">
          <h2 className="form-title">Create New Document</h2>
          <p className="form-subtitle">Give your new idea a name to get started</p>

          <form onSubmit={handleCreate} className="create-form">
            <div className="input-group">
              <input
                type="text"
                className="input"
                placeholder="Document Title (e.g., Project Proposal)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/home')}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Create Document
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DocumentForm;
