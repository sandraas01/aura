import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../Components/axiosInstance';
import { io } from 'socket.io-client';
import './DocumentEditor.css';

const socket = io('http://localhost:5000');

export default function DocumentEditor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [doc, setDoc] = useState({ title: '', content: '' });
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [fontFamily, setFontFamily] = useState('Inter');
  const [fontSize, setFontSize] = useState('16');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showFileMenu, setShowFileMenu] = useState(false);
  const [showEditMenu, setShowEditMenu] = useState(false);
  const [showInsertMenu, setShowInsertMenu] = useState(false);
  const [showViewMenu, setShowViewMenu] = useState(false);
  const [showHelpMenu, setShowHelpMenu] = useState(false);

  const contentRef = useRef(null);
  const editorPageRef = useRef(null);

  const senderId = sessionStorage.getItem('userId');
  const token = sessionStorage.getItem('token');

  useEffect(() => {
    socket.on('connect', () => console.log('✅ Connected:', socket.id));
    return () => {
      socket.off('connect');
    };
  }, []);

  useEffect(() => {
    const fetchDocument = async () => {
      try {
        const res = await axios.get(`/documents/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setDoc(res.data);
        socket.emit('joinDocument', id);
      } catch (err) {
        console.error('❌ Error fetching document:', err);
      }
    };

    if (token && id) {
      fetchDocument();
    }

    socket.on('receiveUpdate', (updatedDoc) => {
      setDoc(prev => ({ ...prev, ...updatedDoc }));
    });

    return () => socket.off('receiveUpdate');
  }, [id, token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...doc, [name]: value };
    setDoc(updated);
    socket.emit('documentUpdate', { documentId: id, ...updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/documents/${id}`, doc, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('✅ Document saved successfully.');
      navigate('/home');
    } catch (err) {
      console.error('❌ Save failed:', err);
      alert('Failed to save the document.');
    }
  };

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await axios.get(`/chat/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMessages(res.data);
      } catch (err) {
        console.error('❌ Failed to load messages:', err);
      }
    };

    if (token && id) {
      fetchMessages();
    }

    socket.on('receiveMessage', (msg) => setMessages((prev) => [...prev, msg]));
    return () => socket.off('receiveMessage');
  }, [id, token]);

  const handleSend = () => {
    if (!senderId || !message.trim()) return;
    socket.emit('sendMessage', { documentId: id, message, senderId });
    setMessage('');
  };

  // Toolbar Functions
  const handleNewDocument = () => {
    if (window.confirm('Create a new document? Any unsaved changes will be lost.')) {
      navigate('/home');
    }
  };

  // Helper to insert text at cursor position
  const insertAtCursor = (text) => {
    const textarea = contentRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentContent = doc.content;
    const newContent = currentContent.substring(0, start) + text + currentContent.substring(end);

    const updated = { ...doc, content: newContent };
    setDoc(updated);
    socket.emit('documentUpdate', { documentId: id, ...updated });

    // Restore focus and cursor position
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + text.length, start + text.length);
    }, 0);
  };

  // Click Outside to Close Menus
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.menu-bar')) {
        closeAllMenus();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handlePrint = () => {
    window.print();
    closeAllMenus();
  };

  const handleCut = () => {
    const textarea = contentRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);

    if (selectedText) {
      navigator.clipboard.writeText(selectedText).then(() => {
        insertAtCursor(''); // Remove the text after copying
      }).catch(err => console.error('Failed to cut text: ', err));
    }
    closeAllMenus();
  };

  const handleCopy = () => {
    const textarea = contentRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);

    if (selectedText) {
      navigator.clipboard.writeText(selectedText)
        .then(() => textarea.focus())
        .catch(err => console.error('Failed to copy text: ', err));
    }
    closeAllMenus();
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        insertAtCursor(text);
      }
    } catch (err) {
      console.error('Failed to read clipboard contents: ', err);
      alert('Unable to paste. Please allow clipboard permissions or use Ctrl+V.');
    }
    closeAllMenus();
  };

  const handleUndo = () => {
    if (contentRef.current) {
      contentRef.current.focus();
      document.execCommand('undo');
    }
    closeAllMenus();
  };

  const handleRedo = () => {
    if (contentRef.current) {
      contentRef.current.focus();
      document.execCommand('redo');
    }
    closeAllMenus();
  };

  const handleInsertImage = () => {
    const url = prompt('Enter image URL:');
    if (url) {
      insertAtCursor(`![Image](${url})`);
    }
    closeAllMenus();
  };

  const handleInsertLink = () => {
    const url = prompt('Enter URL:');
    if (url) {
      insertAtCursor(`[Link](${url})`);
    }
    closeAllMenus();
  };

  const handleInsertTable = () => {
    const tableTemplate = `
| Header 1 | Header 2 |
| -------- | -------- |
| Cell 1   | Cell 2   |
`;
    insertAtCursor(tableTemplate);
    closeAllMenus();
  };

  const handleAbout = () => {
    alert('Live Docy - A Real-time Collaborative Document Editor\\nVersion 1.0.0');
    closeAllMenus();
  };

  const handleDocumentation = () => {
    window.open('https://github.com/your-repo/live-docy', '_blank');
    closeAllMenus();
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      editorPageRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleFontFamilyChange = (e) => {
    setFontFamily(e.target.value);
  };

  const handleFontSizeChange = (e) => {
    setFontSize(e.target.value);
  };

  const closeAllMenus = () => {
    setShowFileMenu(false);
    setShowEditMenu(false);
    setShowInsertMenu(false);
    setShowViewMenu(false);
    setShowHelpMenu(false);
  };



  return (
    <div className="editor-page" ref={editorPageRef}>
      <main className="editor-container">
        <section className="editor-pane">
          {/* Toolbar */}
          <div className="toolbar-container">
            {/* Menu Bar */}
            <div className="menu-bar" role="menubar">
              <button className="menu-item" aria-haspopup="true" aria-expanded={showFileMenu} onClick={() => { setShowFileMenu(!showFileMenu); setShowEditMenu(false); setShowInsertMenu(false); setShowViewMenu(false); setShowHelpMenu(false); }}>
                File ▾
              </button>
              <div className={`dropdown-menu ${showFileMenu ? 'show' : ''}`} role="menu">
                <button className="menu-option" role="menuitem" onClick={handleNewDocument}>New</button>
                <button className="menu-option" role="menuitem" onClick={() => navigate('/home')}>Open</button>
                <button className="menu-option" role="menuitem" onClick={handleSubmit}>Save</button>
                <button className="menu-option" role="menuitem" onClick={handlePrint}>Print</button>
              </div>

              <button className="menu-item" aria-haspopup="true" aria-expanded={showEditMenu} onClick={() => { setShowEditMenu(!showEditMenu); setShowFileMenu(false); setShowInsertMenu(false); setShowViewMenu(false); setShowHelpMenu(false); }}>
                Edit ▾
              </button>
              <div className={`dropdown-menu ${showEditMenu ? 'show' : ''}`} role="menu">
                <button className="menu-option" role="menuitem" onClick={handleUndo}>Undo</button>
                <button className="menu-option" role="menuitem" onClick={handleRedo}>Redo</button>
                <div className="menu-divider"></div>
                <button className="menu-option" role="menuitem" onClick={handleCut}>Cut</button>
                <button className="menu-option" role="menuitem" onClick={handleCopy}>Copy</button>
                <button className="menu-option" role="menuitem" onClick={handlePaste}>Paste</button>
              </div>

              <button className="menu-item" aria-haspopup="true" aria-expanded={showInsertMenu} onClick={() => { setShowInsertMenu(!showInsertMenu); setShowFileMenu(false); setShowEditMenu(false); setShowViewMenu(false); setShowHelpMenu(false); }}>
                Insert ▾
              </button>
              <div className={`dropdown-menu ${showInsertMenu ? 'show' : ''}`} role="menu">
                <button className="menu-option" role="menuitem" onClick={handleInsertImage}>Image</button>
                <button className="menu-option" role="menuitem" onClick={handleInsertTable}>Table</button>
                <button className="menu-option" role="menuitem" onClick={handleInsertLink}>Link</button>
              </div>

              <button className="menu-item" aria-haspopup="true" aria-expanded={showViewMenu} onClick={() => { setShowViewMenu(!showViewMenu); setShowFileMenu(false); setShowEditMenu(false); setShowInsertMenu(false); setShowHelpMenu(false); }}>
                View ▾
              </button>
              <div className={`dropdown-menu ${showViewMenu ? 'show' : ''}`} role="menu">
                <button className="menu-option" role="menuitem" onClick={toggleFullscreen}>
                  {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                </button>
              </div>

              <button className="menu-item" aria-haspopup="true" aria-expanded={showHelpMenu} onClick={() => { setShowHelpMenu(!showHelpMenu); setShowFileMenu(false); setShowEditMenu(false); setShowInsertMenu(false); setShowViewMenu(false); }}>
                Help ▾
              </button>
              <div className={`dropdown-menu ${showHelpMenu ? 'show' : ''}`} role="menu">
                <button className="menu-option" role="menuitem" onClick={handleDocumentation}>Documentation</button>
                <button className="menu-option" role="menuitem" onClick={handleAbout}>About</button>
              </div>
            </div>

            {/* Icon Toolbar */}
            <div className="icon-toolbar">
              <button className="toolbar-btn" onClick={handleNewDocument} title="New Document">
                📄
              </button>
              <button className="toolbar-btn" onClick={() => navigate('/home')} title="Open">
                📂
              </button>
              <button className="toolbar-btn" onClick={handleSubmit} title="Save">
                💾
              </button>
              <button className="toolbar-btn" onClick={handlePrint} title="Print">
                🖨️
              </button>

              <div className="toolbar-divider"></div>

              <button className="toolbar-btn" onClick={handleCut} title="Cut">
                ✂️
              </button>
              <button className="toolbar-btn" onClick={handleCopy} title="Copy">
                📋
              </button>
              <button className="toolbar-btn" onClick={handlePaste} title="Paste">
                📌
              </button>

              <div className="toolbar-divider"></div>

              <button className="toolbar-btn" onClick={handleUndo} title="Undo">
                ↶
              </button>
              <button className="toolbar-btn" onClick={handleRedo} title="Redo">
                ↷
              </button>

              <div className="toolbar-divider"></div>

              {/* Font Family Dropdown */}
              <select
                className="toolbar-select"
                value={fontFamily}
                onChange={handleFontFamilyChange}
                title="Font Family"
              >
                <option value="Inter">Inter</option>
                <option value="Arial">Arial</option>
                <option value="Georgia">Georgia</option>
                <option value="Times New Roman">Times New Roman</option>
                <option value="Courier New">Courier New</option>
                <option value="Verdana">Verdana</option>
                <option value="Comic Sans MS">Comic Sans MS</option>
                <option value="Trebuchet MS">Trebuchet MS</option>
              </select>

              {/* Font Size Dropdown */}
              <select
                className="toolbar-select"
                value={fontSize}
                onChange={handleFontSizeChange}
                title="Font Size"
              >
                <option value="12">12</option>
                <option value="14">14</option>
                <option value="16">16</option>
                <option value="18">18</option>
                <option value="20">20</option>
                <option value="24">24</option>
                <option value="28">28</option>
                <option value="32">32</option>
                <option value="36">36</option>
              </select>

              <div className="toolbar-divider"></div>

              <button className="toolbar-btn" onClick={toggleFullscreen} title="Toggle Fullscreen">
                ⛶
              </button>
            </div>
          </div>

          <div className="editor-header">
            <h2 className="section-title">📝 Edit Document</h2>
            <button onClick={() => navigate('/home')} className="btn-back">Back to Dashboard</button>
          </div>

          <form onSubmit={handleSubmit} className="editor-form">
            <input
              name="title"
              value={doc.title}
              onChange={handleChange}
              className="input title-input"
              placeholder="Document Title"
              style={{ fontFamily: fontFamily }}
              required
            />
            <textarea
              ref={contentRef}
              name="content"
              value={doc.content}
              onChange={handleChange}
              className="input content-input"
              placeholder="Start writing..."
              rows={20}
              style={{
                fontFamily: fontFamily,
                fontSize: `${fontSize}px`
              }}
              required
            />
            <button type="submit" className="btn primary">Save Document</button>
          </form>
        </section>

        <section className="chat-pane">
          <div className="chat-block">
            <h2 className="section-title">💬 Team Chat</h2>
            <div className="chat-messages">
              {messages.length === 0 ? (
                <p className="no-messages">No messages yet. Start the conversation!</p>
              ) : (
                messages.map((msg, index) => (
                  <div key={msg._id || index} className={`chat-message ${msg.sender?._id === senderId ? 'own-message' : ''}`}>
                    <strong className="chat-user">{msg.sender?.name || 'User'}:</strong>
                    <span className="chat-text">{msg.message}</span>
                  </div>
                ))
              )}
            </div>
            <div className="chat-input-row">
              <input
                type="text"
                className="input chat-input"
                placeholder="Type a message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              />
              <button className="btn accent" onClick={handleSend}>Send</button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
