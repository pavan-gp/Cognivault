import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { 
  UploadCloud, Camera, Shield, AlertCircle, FileVideo, 
  Image as ImageIcon, Loader2, Video, RefreshCw 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const UploadDropzone = ({ onAnalysisComplete }) => {
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' or 'camera'
  
  // Upload State
  const [isDragActive, setIsDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [fileType, setFileType] = useState(null); // 'video' or 'image'
  
  // Camera State
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedChunks, setRecordedChunks] = useState([]);
  const [recordedFile, setRecordedFile] = useState(null);

  // Global State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  const startCamera = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraActive(true);
      setRecordedFile(null);
    } catch (err) {
      setError("Camera access denied or no camera found.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
    setIsCameraActive(false);
    setIsRecording(false);
  };

  const startRecording = () => {
    setRecordedChunks([]);
    if (videoRef.current && videoRef.current.srcObject) {
      const mediaRecorder = new MediaRecorder(videoRef.current.srcObject, {
        mimeType: 'video/webm' 
      });
      mediaRecorderRef.current = mediaRecorder;
      
      let localChunks = [];
      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          localChunks.push(event.data);
          setRecordedChunks((prev) => [...prev, event.data]);
        }
      };

      mediaRecorder.onstop = () => {
        // Use local chunks array to guarantee data isn't lost in state closure
        const blob = new Blob(localChunks, { type: "video/webm" });
        if (blob.size === 0) {
            setError("Recording failed: Empty video data. Please check camera permissions.");
            setRecordedFile(null);
        } else {
            const rFile = new File([blob], "live_recording.webm", { type: "video/webm" });
            setRecordedFile(rFile);
        }
        stopCamera();
      };

      // Request data every 1 second to force buffer flush
      mediaRecorder.start(1000); 
      setIsRecording(true);
      
      // Auto stop recording after 10 seconds for hackathon demo limits
      setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
             stopRecording();
        }
      }, 10000);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.requestData(); // Force flush remaining data
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  }, []);

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  };

  const handleFileSelected = (selectedFile) => {
    setError(null);
    const validVideoTypes = ['video/mp4', 'video/avi', 'video/quicktime', 'video/x-matroska', 'video/webm'];
    const validImageTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    
    if (validVideoTypes.includes(selectedFile.type) || selectedFile.name.match(/\.(mp4|avi|mov|mkv|webm)$/i)) {
      setFileType('video');
      setFile(selectedFile);
    } else if (validImageTypes.includes(selectedFile.type) || selectedFile.name.match(/\.(jpg|jpeg|png)$/i)) {
      setFileType('image');
      setFile(selectedFile);
    } else {
       setError("Please upload a valid Video (MP4, AVI, MOV) or Image (JPG, PNG).");
       return;
    }
  };

  const captureImage = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        const rFile = new File([blob], "live_capture.jpg", { type: "image/jpeg" });
        setRecordedFile(rFile);
        stopCamera();
      }, "image/jpeg", 0.95);
    }
  };

  const startAnalysis = async () => {
    const fileToUpload = activeTab === 'upload' ? file : recordedFile;
    const typeToUpload = activeTab === 'upload' ? fileType : (recordedFile?.type.startsWith('image/') ? 'image' : 'video');
    
    if (!fileToUpload) return;
    
    setIsAnalyzing(true);
    setError(null);
    
    const formData = new FormData();
    const endpointFolder = typeToUpload === 'image' ? 'image' : 'video';
    formData.append(endpointFolder, fileToUpload);

    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'multipart/form-data' };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const apiUrl = typeToUpload === 'image' ? 'http://localhost:5000/api/analyze/image' : 'http://localhost:5000/api/analyze';
      const response = await axios.post(apiUrl, formData, { headers });
      
      // Pass the mediaType explicitly back up to the parent if needed, 
      // but the result payload will dictate how the dashboard renders it.
      onAnalysisComplete({ ...response.data.result, media_type: typeToUpload });
      
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "An error occurred during analysis. Make sure the backend is running.");
      setIsAnalyzing(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full max-w-2xl mx-auto"
    >
      <div className="glass-panel p-8 md:p-12 relative overflow-hidden group">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50 blur-sm"></div>

        <h2 className="text-3xl font-semibold mb-2 text-center text-slate-900 dark:text-white">
          Upload Forensic Media
        </h2>
        
        {/* Tab Selection */}
        <div className="flex justify-center mb-8 mt-6">
          <div className="flex p-1 bg-slate-200/50 dark:bg-white/5 rounded-xl border border-slate-300 dark:border-white/10">
             <button 
                onClick={() => { setActiveTab('upload'); stopCamera(); setError(null); }}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all ${activeTab === 'upload' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
             >
                <UploadCloud className="w-4 h-4" /> File Upload
             </button>
             <button 
                onClick={() => { setActiveTab('camera'); setFile(null); startCamera(); setError(null); }}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all ${activeTab === 'camera' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
             >
                <Camera className="w-4 h-4" /> Live Camera
             </button>
          </div>
        </div>


        {activeTab === 'upload' ? (
          <form 
            onDragEnter={handleDrag}
            onSubmit={(e) => e.preventDefault()}
            className="relative"
          >
            <input 
              type="file" 
              id="media-upload" 
              className="hidden" 
              accept="video/mp4,video/avi,video/quicktime,video/x-matroska,video/webm,image/jpeg,image/png,image/jpg"
              onChange={handleChange}
            />
            
            <label 
              htmlFor="media-upload"
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`
                flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-2xl cursor-pointer
                transition-all duration-300 ease-in-out relative z-10 
                ${isDragActive 
                  ? 'border-sky-500 bg-sky-500/10 dark:border-green-500 dark:bg-green-500/10 scale-105' 
                  : 'border-slate-300 dark:border-white/10 bg-white/40 dark:bg-white/5 hover:bg-white/60 dark:hover:bg-white/10 hover:border-sky-400/50 dark:hover:border-green-400/50'
                }
                ${file ? 'border-success/50 bg-success/5' : ''}
              `}
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center transform transition-transform duration-300">
                {file ? (
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex flex-col items-center"
                  >
                    <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mb-4 text-success border border-success/30">
                      {fileType === 'video' ? <FileVideo className="w-8 h-8" /> : <ImageIcon className="w-8 h-8" />}
                    </div>
                    <p className="text-lg font-medium text-slate-900 dark:text-white mb-1">{file.name}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                  </motion.div>
                ) : (
                  <>
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 transition-colors duration-300 ${isDragActive ? 'bg-sky-500/20 text-sky-600 dark:bg-green-500/20 dark:text-green-400' : 'bg-slate-200/50 dark:bg-white/5 text-slate-500 dark:text-slate-400 group-hover:bg-sky-500/10 group-hover:text-sky-500 dark:group-hover:bg-green-500/10 dark:group-hover:text-green-400'}`}>
                      <UploadCloud className={`w-10 h-10 ${isDragActive ? 'animate-bounce' : ''}`} />
                    </div>
                    <p className="mb-2 text-lg text-slate-700 dark:text-slate-300"><span className="font-semibold text-slate-900 dark:text-white">Click to upload</span> or drag and drop</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Supports MP4, AVI, MOV or static PNG/JPG for biometric frame analysis.</p>
                  </>
                )}
              </div>
            </label>
          </form>
        ) : (
          <div className="flex flex-col items-center w-full">
            <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden border border-slate-700">
              {!recordedFile ? (
                 <>
                   <video 
                     ref={videoRef} 
                     autoPlay 
                     playsInline 
                     muted 
                     className="w-full h-full object-cover transform scale-x-[-1]"
                   />
                   {!isCameraActive && (
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80">
                         <button onClick={startCamera} className="glass-button px-6 py-2 rounded-lg text-sm">Enable Camera</button>
                      </div>
                   )}
                   {isRecording && (
                     <div className="absolute top-4 right-4 flex items-center gap-2 bg-red-500/20 text-red-500 px-3 py-1 rounded-full border border-red-500/50 backdrop-blur-md animate-pulse">
                       <div className="w-2 h-2 rounded-full bg-red-500"></div> Recording...
                     </div>
                   )}
                 </>
              ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-success/10 text-success border-2 border-success/30">
                      <Video className="w-16 h-16 mb-4" />
                      <p className="text-lg font-bold">Recording Captured Successfully</p>
                      <button onClick={startCamera} className="mt-4 text-sm underline hover:text-success/80">Retake Video</button>
                  </div>
              )}
            </div>
            
            {isCameraActive && !recordedFile && (
               <div className="mt-6 flex flex-row items-center justify-center gap-4">
                 {!isRecording ? (
                    <>
                       <button onClick={captureImage} className="glass-button bg-blue-500/20 hover:bg-blue-500/30 border-blue-500/50 text-blue-100 flex items-center gap-2 px-6 py-3 rounded-full font-bold">
                          <ImageIcon className="w-5 h-5" /> Take Photo
                       </button>
                       <button onClick={startRecording} className="glass-button bg-red-500/20 hover:bg-red-500/30 border-red-500/50 text-red-100 flex items-center gap-2 px-6 py-3 rounded-full font-bold">
                          <div className="w-3 h-3 rounded-full bg-red-500"></div> Record Video
                       </button>
                    </>
                 ) : (
                    <button onClick={stopRecording} className="glass-button flex items-center gap-2 px-8 py-3 rounded-full font-bold">
                       Stop Recording
                    </button>
                 )}
               </div>
            )}
          </div>
        )}

        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 p-4 rounded-xl bg-danger/10 border border-danger/20 flex items-start gap-3 text-red-500 font-medium"
            >
              <AlertCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
              <p className="text-sm">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 flex justify-center">
          <button
            onClick={startAnalysis}
            disabled={(!file && !recordedFile) || isAnalyzing}
            className={`
              glass-button w-full md:w-auto flex items-center justify-center gap-2 text-lg px-12 py-4 rounded-xl shadow-lg shadow-blue-500/10 dark:shadow-green-500/10
              ${(!file && !recordedFile) ? 'opacity-50 cursor-not-allowed bg-slate-700/50 shadow-none hover:scale-100 dark:hover:shadow-none' : ''}
              ${isAnalyzing ? 'cursor-wait bg-blue-500/20 dark:bg-green-500/20' : ''}
            `}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing Media...
              </>
            ) : (
              "Run Forensic Analysis"
            )}
          </button>
        </div>

      </div>
    </motion.div>
  );
};

export default UploadDropzone;
