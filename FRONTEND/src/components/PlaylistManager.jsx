import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './style.css';
import config from './config.js';

const baseUrl = `${config.url}/musicapi`;

const PlaylistManager = () => {
  const [songs, setSongs] = useState([]);
  const [song, setSong] = useState({ id: '', title: '', artist: '', mood: '', album: '', year: '' });
  const [idToFetch, setIdToFetch] = useState('');
  const [fetchedSong, setFetchedSong] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [editMode, setEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchAllSongs();
  }, []);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(''), 4000);
    return () => clearTimeout(t);
  }, [message]);

  const fetchAllSongs = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get(`${baseUrl}/all`);
      setSongs(res.data || []);
    } catch (err) {
      showMessage('Failed to fetch songs', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const showMessage = (text, type = 'success') => {
    setMessage(text);
    setMessageType(type);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSong((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setSong({ id: '', title: '', artist: '', mood: '', album: '', year: '' });
    setEditMode(false);
  };

  const validateForm = () => {
    if (!song.id.trim() || !song.title.trim() || !song.artist.trim()) {
      showMessage('ID, Title, and Artist are required', 'error');
      return false;
    }
    return true;
  };

  const addSong = async () => {
    if (!validateForm()) return;
    try {
      await axios.post(`${baseUrl}/add`, { ...song, id: Number(song.id) });
      showMessage('Song added successfully');
      fetchAllSongs();
      resetForm();
    } catch {
      showMessage('Error adding song', 'error');
    }
  };

  const updateSong = async () => {
    if (!validateForm()) return;
    try {
      await axios.put(`${baseUrl}/update`, { ...song, id: Number(song.id) });
      showMessage('Song updated successfully');
      fetchAllSongs();
      resetForm();
    } catch {
      showMessage('Error updating song', 'error');
    }
  };

  const deleteSong = async (id) => {
    if (!window.confirm(`Delete song with ID ${id}?`)) return;
    try {
      await axios.delete(`${baseUrl}/delete/${id}`);
      showMessage('Song deleted successfully');
      fetchAllSongs();
    } catch {
      showMessage('Error deleting song', 'error');
    }
  };

  const getSongById = async () => {
    if (!idToFetch) {
      showMessage('Enter an ID to fetch', 'error');
      return;
    }
    try {
      const res = await axios.get(`${baseUrl}/get/${idToFetch}`);
      setFetchedSong(res.data);
      showMessage('');
    } catch {
      setFetchedSong(null);
      showMessage('Song not found', 'error');
    }
  };

  const handleEdit = (s) => {
    setSong({
      id: s.id?.toString() ?? '',
      title: s.title ?? '',
      artist: s.artist ?? '',
      mood: s.mood ?? '',
      album: s.album ?? '',
      year: s.year ?? '',
    });
    setEditMode(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visibleSongs = songs.filter((s) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      s.title?.toLowerCase().includes(q) ||
      s.artist?.toLowerCase().includes(q) ||
      s.album?.toLowerCase().includes(q) ||
      s.mood?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="container">
      <div className="header">
        <h1> Playlist Manager</h1>
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search by title, artist, album..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button onClick={fetchAllSongs} className="refresh">{isLoading ? 'Loading...' : 'Refresh'}</button>
        </div>
      </div>

      {message && (
        <div className={`message ${messageType}`}>
          {message}
        </div>
      )}

      <div className="content">
        {/* Left Form */}
        <div className="form-section">
          <h2>{editMode ? 'Edit Song' : 'Add Song'}</h2>
          <form>
            <input name="id" type="number" placeholder="ID" value={song.id} onChange={handleChange} />
            <input name="title" placeholder="Title" value={song.title} onChange={handleChange} />
            <input name="artist" placeholder="Artist" value={song.artist} onChange={handleChange} />
            <input name="mood" placeholder="Mood" value={song.mood} onChange={handleChange} />
            <input name="album" placeholder="Album" value={song.album} onChange={handleChange} />
            <input name="year" placeholder="Year" value={song.year} onChange={handleChange} />

            <div className="btn-row">
              {!editMode ? (
                <button type="button" onClick={addSong} className="add">Add</button>
              ) : (
                <>
                  <button type="button" onClick={updateSong} className="add">Update</button>
                  <button type="button" onClick={resetForm} className="reset">Cancel</button>
                </>
              )}
            </div>
          </form>

          <div className="fetch-section">
            <h4>Fetch Song by ID</h4>
            <input
              type="number"
              placeholder="Enter ID"
              value={idToFetch}
              onChange={(e) => setIdToFetch(e.target.value)}
            />
            <div className="btn-row">
              <button type="button" onClick={getSongById} className="add">Fetch</button>
              <button type="button" onClick={() => { setFetchedSong(null); setIdToFetch(''); }} className="reset">Clear</button>
            </div>
            {fetchedSong && (
              <pre className="json-pre">{JSON.stringify(fetchedSong, null, 2)}</pre>
            )}
          </div>
        </div>

        {/* Right Song List */}
        <div className="song-list">
          <h2>All Songs ({visibleSongs.length})</h2>
          {visibleSongs.length === 0 ? (
            <p className="muted">{isLoading ? 'Loading...' : 'No songs found.'}</p>
          ) : (
            visibleSongs.map((m) => (
              <div className="song-card" key={m.id}>
                <div className="card-top">
                  <strong>{m.title}</strong>
                  <div className="actions">
                    <button onClick={() => handleEdit(m)}>Edit</button>
                    <button onClick={() => deleteSong(m.id)} className="danger">Delete</button>
                  </div>
                </div>
                <p>{m.artist}</p>
                <p>{m.album || '—'} | {m.year || '—'}</p>
                <p className="mood-tag">{m.mood || '—'}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default PlaylistManager;
