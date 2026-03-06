import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { History, FileVideo, FileImage, ShieldAlert, ShieldCheck, Loader2, Trash2 } from 'lucide-react';
import axios from 'axios';

const DashboardPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(response.data.history);
    } catch (err) {
      setError('Failed to load analysis history.');
    } finally {
      setLoading(false);
    }
  };

  const deleteHistory = async (id) => {
    if (!window.confirm('Are you sure you want to delete this analysis record?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/history/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory((prevHistory) => prevHistory.filter(record => record._id !== id));
    } catch (err) {
      console.error("Delete failed", err);
      alert('Failed to delete history record.');
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin mb-4" />
        <p>Loading your vault history...</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-5xl mx-auto"
    >
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 rounded-xl bg-sky-500/20 text-sky-500 dark:bg-green-500/20 dark:text-green-400">
          <History className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Analysis History</h2>
          <p className="text-slate-500 dark:text-slate-400">Review past deepfake and liveness detection logs.</p>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 text-red-500 border border-red-500/20">
          {error}
        </div>
      )}

      {history.length === 0 ? (
        <div className="glass-panel p-12 text-center flex flex-col items-center">
          <History className="w-16 h-16 text-slate-300 dark:text-white/20 mb-4" />
          <h3 className="text-xl font-semibold mb-2 text-slate-900 dark:text-white">No history found</h3>
          <p className="text-slate-500 dark:text-slate-400">Upload a video or image in the Analyzer to see your history here.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {history.map((record) => {
            const isFake = record.result.final_status === 'REJECTED_FAKE';
            
            return (
              <motion.div 
                key={record._id}
                initial={{ opacity: 0, scale: 0.98 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="glass-panel p-5 flex items-center justify-between group hover:border-sky-500/50 dark:hover:border-green-500/50 transition-colors"
              >
                <div className="flex items-center gap-5">
                  <div className={`p-4 rounded-xl flex items-center justify-center ${
                    isFake ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'
                  }`}>
                    {isFake ? <ShieldAlert className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
                  </div>
                  
                  <div>
                    <h4 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      {record.filename}
                      <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300 flex items-center gap-1 uppercase tracking-wider">
                        {record.media_type === 'image' ? <FileImage className="w-3 h-3" /> : <FileVideo className="w-3 h-3"/>}
                        {record.media_type}
                      </span>
                    </h4>
                    <span className="text-sm text-slate-500 dark:text-slate-400 mt-1 block">
                      {formatDate(record.timestamp)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className={`text-xl font-bold ${isFake ? 'text-red-500' : 'text-green-500'}`}>
                      {(record.result.deepfake_probability * 100).toFixed(1)}% Fake Prob.
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      Status: <span className="font-semibold">{record.result.final_status.replace('_', ' ')}</span>
                    </div>
                  </div>
                  
                  <div className="w-px h-10 bg-slate-200 dark:bg-white/10 hidden sm:block"></div>
                  
                  <button 
                    onClick={() => deleteHistory(record._id)}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                    title="Delete Record"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default DashboardPage;
