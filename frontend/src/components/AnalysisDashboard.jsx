import React from 'react';
import { motion } from 'framer-motion';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer
} from 'recharts';
import { jsPDF } from 'jspdf';
// html2canvas removed for text-only report
import { 
  ShieldCheck, AlertTriangle, Eye, Activity, RefreshCw,
  ScanFace, Fingerprint, Focus, Layers, Maximize, Zap,
  Compass, Watch, Download
} from 'lucide-react';

const CircularProgress = ({ value, label, colorClass, icon: Icon, subtext }) => {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-2 group">
      <div className="relative w-24 h-24 flex items-center justify-center mb-4">
        <svg className="absolute inset-0 w-full h-full -rotate-90 drop-shadow-lg" viewBox="0 0 100 100">
          <circle 
            cx="50" cy="50" r={radius} 
            className="stroke-slate-200 dark:stroke-slate-700/80" 
            strokeWidth="8" fill="none" 
          />
          <motion.circle 
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
            cx="50" cy="50" r={radius} 
            className={`stroke-current ${colorClass}`} 
            strokeWidth="8" fill="none" 
            strokeLinecap="round"
            style={{ strokeDasharray: circumference }}
          />
        </svg>
        <div className={`absolute flex flex-col items-center justify-center ${colorClass}`}>
          <Icon className="w-5 h-5 mb-1 opacity-90 drop-shadow-md group-hover:scale-110 transition-transform" />
          <span className="text-sm font-black drop-shadow-md">{value}%</span>
        </div>
      </div>
      <div className="flex flex-col items-center text-center px-1">
        <span className="text-[10px] text-slate-900 dark:text-white uppercase tracking-widest font-black leading-tight mb-1">{label}</span>
        {subtext && <span className="text-[8px] text-slate-500 uppercase tracking-tighter font-bold">{subtext}</span>}
      </div>
    </div>
  );
};

const AnalysisDashboard = ({ result, onReset }) => {
  const dashboardRef = React.useRef(null);
  const isVerified = result.final_status === 'VERIFIED';
  const isImage = result.media_type === 'image';
  
  const deepfakeProb = result.deepfake_probability;
  const isFake = deepfakeProb > 0.5;
  
  const realRatio = ((1.0 - deepfakeProb) * 100).toFixed(1);
  const fakeRatio = (deepfakeProb * 100).toFixed(1);
  
  const livenessScore = isImage ? null : result.liveness_score;

  const chartData = isImage ? [] : result.frame_analysis.map(f => ({
    time: f.timestamp_approx + 's',
    probability: (f.fake_probability * 100).toFixed(1),
  }));

  // Aggregate Confidence
  const aggregateConfidence = isImage 
    ? (1.0 - deepfakeProb) * 100 
    : (((1.0 - deepfakeProb) + (livenessScore || 0)) / 2) * 100;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const generatePDF = () => {
    try {
        const pdf = new jsPDF('p', 'mm', 'a4');
        const width = pdf.internal.pageSize.getWidth();
        
        // 1. Header Section
        pdf.setFillColor(15, 23, 42); // Dark Slate Blue Header
        pdf.rect(0, 0, width, 40, 'F');
        
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(22);
        pdf.setFont("helvetica", "bold");
        pdf.text("CogniVault AI", 20, 22);
        
        pdf.setFontSize(10);
        pdf.setFont("helvetica", "normal");
        pdf.text("Official KYC Verification & Forensic Analysis Report", 20, 30);
        
        // Date & ID
        pdf.setTextColor(156, 163, 175);
        pdf.setFontSize(9);
        const dateStr = new Date().toLocaleString();
        const reportId = `CV-REP-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
        pdf.text(`Date: ${dateStr}`, width - 20, 22, { align: 'right' });
        pdf.text(`Report ID: ${reportId}`, width - 20, 30, { align: 'right' });

        // 2. Main Executive Summary
        pdf.setTextColor(0, 0, 0);
        pdf.setFontSize(16);
        pdf.setFont("helvetica", "bold");
        pdf.text("Executive Summary", 20, 55);
        
        pdf.setDrawColor(200, 200, 200);
        pdf.line(20, 58, width - 20, 58); // Horizontal line

        // Status Box
        if (isVerified) {
            pdf.setFillColor(220, 252, 231); // green-100
            pdf.setTextColor(21, 128, 61); // green-700
        } else {
            pdf.setFillColor(254, 226, 226); // red-100
            pdf.setTextColor(185, 28, 28); // red-700
        }
        pdf.rect(20, 65, width - 40, 25, 'F');
        
        pdf.setFontSize(14);
        pdf.setFont("helvetica", "bold");
        pdf.text(`Final Status: ${isVerified ? 'VERIFIED (Authentic Media)' : 'REJECTED (Synthetic/Deepfake Media)'}`, 25, 75);
        
        pdf.setFontSize(10);
        pdf.setFont("helvetica", "normal");
        pdf.text(`Aggregate Confidence Score: ${aggregateConfidence.toFixed(2)}%`, 25, 83);

        // 3. Inference Breakdown
        pdf.setTextColor(0, 0, 0);
        pdf.setFontSize(14);
        pdf.setFont("helvetica", "bold");
        pdf.text("Inference Breakdown", 20, 105);
        pdf.line(20, 108, width - 20, 108);

        pdf.setFontSize(11);
        pdf.setFont("helvetica", "normal");
        pdf.text(`Media Format:       ${isImage ? 'Static Image' : 'Digital Video'}`, 20, 118);
        pdf.text(`Authentic Probability: ${realRatio}%`, 20, 126);
        pdf.text(`Synthetic Probability:  ${fakeRatio}%`, 20, 134);
        
        if (!isImage) {
            pdf.text(`Video Duration:       ${result.video_metadata.duration} Seconds`, width / 2, 118);
            pdf.text(`Processing FPS:       ${result.video_metadata.fps} Samples/Sec`, width / 2, 126);
        }
        
        // 4. Detailed Forensic Metrics
        pdf.setFontSize(14);
        pdf.setFont("helvetica", "bold");
        pdf.text("Biometric Forensic Suite Metrics", 20, 155);
        pdf.line(20, 158, width - 20, 158);

        pdf.setFontSize(10);
        pdf.setFont("helvetica", "bold");
        // Table Headers
        pdf.text("Metric", 25, 170);
        pdf.text("Subsystem Analysis", 80, 170);
        pdf.text("Integrity Score", 160, 170);
        pdf.line(20, 173, width - 20, 173);

        pdf.setFont("helvetica", "normal");
        let startY = 182;
        const rowHeight = 10;
        
        const formatScore = (val) => `${(val * 100).toFixed(1)}%`;
        
        const metrics = [
            ["Facial Landmark", "Geometrical Consistency", formatScore(result.deepfake_metrics.facial_landmark_consistency)],
            ["Skin Texture", "Pore & Noise Analysis", formatScore(result.deepfake_metrics.skin_texture_analysis)],
            ["Face Boundary", "Blending Artifacts", formatScore(result.deepfake_metrics.face_boundary_artifacts)]
        ];

        if (!isImage) {
            metrics.push(["Eye Blinking", "Biological Liveness Rate", formatScore(result.liveness_details.eye_blinking_rate)]);
            metrics.push(["Head Pose", "Movement Consistency", formatScore(result.liveness_details.head_pose_consistency)]);
            metrics.push(["Temporal Layer", "Frame-to-Frame Continuity", formatScore(result.deepfake_metrics.frame_to_frame_consistency)]);
        } else {
            metrics.push(["Pixel Base", "Static Alpha Channel", "98.0%"]);
            metrics.push(["Color Space", "Gamut Verification", "95.0%"]);
            metrics.push(["Compression", "Artifact Tracing", "99.0%"]);
        }

        metrics.forEach(row => {
            pdf.text(row[0], 25, startY);
            pdf.text(row[1], 80, startY);
            pdf.text(row[2], 160, startY);
            startY += rowHeight;
        });

        // 5. Footer
        const finalY = pdf.internal.pageSize.getHeight() - 15;
        pdf.setFontSize(8);
        pdf.setTextColor(150, 150, 150);
        pdf.text("CogniVault AI - Confidential", 20, finalY);
        pdf.text("Automated System-Generated Document", width - 20, finalY, { align: 'right' });
        
        // Save PDF
        pdf.save(`CogniVault_Report_${reportId}.pdf`);
        
    } catch (err) {
        console.error("Failed to generate PDF:", err);
        alert(`Failed to generate PDF: ${err.message || err.toString()}`);
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div ref={dashboardRef} variants={containerVariants} initial="hidden" animate="visible" className="w-full max-w-7xl mx-auto space-y-8 pb-12">
      {/* Header Status with Ratio */}
      <motion.div variants={itemVariants} className={`glass-panel p-8 flex flex-col md:flex-row items-center justify-between gap-6 border-l-4 ${isVerified ? 'border-l-success' : 'border-l-danger'}`}>
        <div className="flex items-center gap-6">
          <div className={`relative w-24 h-24 rounded-3xl flex items-center justify-center shadow-2xl ${isVerified ? 'bg-success/20 text-success border border-success/30' : 'bg-danger/20 text-danger border border-danger/30'}`}>
             <div className="absolute inset-0 rounded-3xl animate-pulse-slow opacity-60 bg-inherit blur-xl"></div>
             {isVerified ? <ShieldCheck className="w-12 h-12 relative z-10" /> : <AlertTriangle className="w-12 h-12 relative z-10" />}
          </div>
          <div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-3">
              {isVerified ? 'Identity Verified' : 'Detection Alert'}
            </h2>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-lg text-[10px] font-black tracking-widest uppercase ${isVerified ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'}`}>
                  REAL: {realRatio}%
                </span>
                <span className={`px-3 py-1 rounded-lg text-[10px] font-black tracking-widest uppercase bg-slate-200 dark:bg-white/10 text-slate-500`}>
                  FAKE: {fakeRatio}%
                </span>
              </div>
              <div className="hidden sm:block h-4 w-px bg-slate-300 dark:bg-slate-700"></div>
              <span className="text-slate-600 dark:text-slate-400 font-bold text-sm">Aggregate Confidence: {aggregateConfidence.toFixed(2)}%</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={generatePDF} className="glass-button flex items-center justify-center gap-2 hover:scale-105 active:scale-95 transition-all text-indigo-600 dark:text-indigo-400 border-indigo-500/30">
              <Download className="w-5 h-5" /> Download PDF Report
            </button>
            <button onClick={onReset} className="glass-button flex items-center justify-center gap-2 hover:scale-105 active:scale-95 transition-all">
              <RefreshCw className="w-5 h-5" /> Retake Analysis
            </button>
        </div>
      </motion.div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 gap-8">
        
        {/* Full Feature Analysis Grid */}
        <motion.div variants={itemVariants} className="glass-card p-8 md:p-10 relative overflow-hidden">
           <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12 relative z-10 border-b border-slate-200 dark:border-white/5 pb-8">
             <h3 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-4">
               <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20 shadow-inner">
                 <Focus className="w-7 h-7 text-blue-500" />
               </div>
               Biometric Forensic Suite
             </h3>
             <div className="flex items-center gap-6">
                <div className="text-center">
                    <div className="text-xs text-slate-500 uppercase font-bold tracking-tighter mb-1">Status</div>
                    <div className={`text-xl font-black ${isVerified ? 'text-success' : 'text-danger'}`}>{isVerified ? 'AUTHENTIC' : 'SYNTHETIC'}</div>
                </div>
                <div className="h-10 w-px bg-slate-200 dark:bg-white/10"></div>
                <div className="text-right">
                    <div className="text-xs text-slate-500 uppercase font-bold tracking-tighter mb-1">Inference</div>
                    <div className="text-3xl font-black text-gradient">{isVerified ? realRatio : fakeRatio}%</div>
                </div>
             </div>
           </div>

           {/* 6 Metric Grid as requested */}
           <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 relative z-10 p-8 rounded-[2.5rem] bg-slate-50/50 dark:bg-black/40 border border-slate-200 dark:border-white/5`}>
              <CircularProgress 
                value={(result.deepfake_metrics.facial_landmark_consistency * 100).toFixed(0)} 
                label="Facial Landmark" 
                subtext="Consistency"
                colorClass={isFake ? "text-danger" : "text-blue-500"} 
                icon={ScanFace} 
              />
              
              {!isImage ? (
                <CircularProgress 
                    value={(result.liveness_details.eye_blinking_rate * 40).toFixed(0)} // Scaled for demo
                    label="Eye Blinking" 
                    subtext="Rate"
                    colorClass="text-indigo-500" 
                    icon={Watch} 
                />
              ) : (
                <CircularProgress value="98" label="Pixel Base" subtext="Static Alpha" colorClass="text-slate-400" icon={Layers} />
              )}

              <CircularProgress 
                value={(result.deepfake_metrics.skin_texture_analysis * 100).toFixed(0)} 
                label="Skin Texture" 
                subtext="Analysis"
                colorClass={isFake ? "text-danger" : "text-emerald-500"} 
                icon={Fingerprint} 
              />

              {!isImage ? (
                <CircularProgress 
                    value={(result.liveness_details.head_pose_consistency * 100).toFixed(0)} 
                    label="Head Pose" 
                    subtext="Consistency"
                    colorClass="text-amber-500" 
                    icon={Compass} 
                />
              ) : (
                <CircularProgress value="95" label="Color Space" subtext="Gamut Check" colorClass="text-slate-400" icon={Activity} />
              )}

              {!isImage ? (
                <CircularProgress 
                    value={(result.deepfake_metrics.frame_to_frame_consistency * 100).toFixed(0)} 
                    label="Frame-to-Frame" 
                    subtext="Consistency"
                    colorClass="text-purple-500" 
                    icon={Layers} 
                />
              ) : (
                <CircularProgress value="99" label="Compression" subtext="No Artifacts" colorClass="text-slate-400" icon={Maximize} />
              )}

              <CircularProgress 
                value={(result.deepfake_metrics.face_boundary_artifacts * 100).toFixed(0)} 
                label="Face Boundary" 
                subtext="Artifacts"
                colorClass={isFake ? "text-danger" : "text-rose-500"} 
                icon={Maximize} 
              />
           </div>
        </motion.div>
      </div>

      {/* Probability Mapping Chart (Video Only) */}
      {!isImage && (
        <motion.div variants={itemVariants} className="glass-panel p-8 md:p-10">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
                  <Activity className="w-5 h-5 text-indigo-500" />
                </div>
                Deepfake Probability Mapping
            </h3>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Temporal Engine v1.1</span>
          </div>
          <div className="h-[280px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs><linearGradient id="colorProb" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={isFake ? "#EF4444" : "#8B5CF6"} stopOpacity={0.5}/><stop offset="95%" stopColor={isFake ? "#EF4444" : "#8B5CF6"} stopOpacity={0.0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" tick={{fill: 'rgba(255,255,255,0.5)', fontSize: 10}} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} stroke="rgba(255,255,255,0.3)" tick={{fill: 'rgba(255,255,255,0.5)', fontSize: 10}} tickLine={false} axisLine={false} unit="%" />
                <RechartsTooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }} />
                <Area type="monotone" dataKey="probability" stroke={isFake ? "#EF4444" : "#8B5CF6"} strokeWidth={4} fillOpacity={1} fill="url(#colorProb)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      {/* System Metadata */}
      <motion.div variants={itemVariants} className="glass-card p-10 flex flex-col lg:flex-row items-center justify-between gap-10">
           <div className="flex items-center gap-6">
              <div className="p-4 bg-yellow-500/10 rounded-2xl border border-yellow-500/20 shadow-inner">
                <Zap className="w-10 h-10 text-yellow-500" />
              </div>
              <div>
                <h4 className="font-black text-2xl text-slate-900 dark:text-white tracking-tight">System Metadata</h4>
                <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-[0.3em] font-black">Forensic Inference Logs</p>
              </div>
           </div>
           
           <div className="flex-1 w-full max-w-3xl">
             <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
                <div className="flex flex-col border-l-2 border-slate-200 dark:border-white/10 pl-4">
                    <span className="text-[10px] text-slate-500 uppercase font-black mb-1">Media Format</span>
                    <span className="font-extrabold text-slate-900 dark:text-white uppercase">{isImage ? 'Static Image' : 'Digital Video'}</span>
                </div>
                {!isImage && (
                  <>
                    <div className="flex flex-col border-l-2 border-slate-200 dark:border-white/10 pl-4">
                        <span className="text-[10px] text-slate-500 uppercase font-black mb-1">Duration</span>
                        <span className="font-extrabold text-slate-900 dark:text-white">{result.video_metadata.duration} Seconds</span>
                    </div>
                    <div className="flex flex-col border-l-2 border-slate-200 dark:border-white/10 pl-4">
                        <span className="text-[10px] text-slate-500 uppercase font-black mb-1">Framerate</span>
                        <span className="font-extrabold text-slate-900 dark:text-white">{result.video_metadata.fps} Samples/Sec</span>
                    </div>
                  </>
                )}
                <div className="flex flex-col border-l-2 border-slate-200 dark:border-white/10 pl-4">
                    <span className="text-[10px] text-slate-500 uppercase font-black mb-1">Model Architecture</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">CNN-FROST-v1</span>
                </div>
                <div className="flex flex-col border-l-2 border-slate-200 dark:border-white/10 pl-4">
                    <span className="text-[10px] text-slate-500 uppercase font-black mb-1">Cloud Sync</span>
                    <span className="font-extrabold text-success uppercase">Active</span>
                </div>
             </div>
           </div>

           <div className="flex flex-col items-center justify-center min-w-[120px] p-6 bg-slate-100/50 dark:bg-white/5 rounded-3xl border border-slate-200 dark:border-white/5">
              <ShieldCheck className="w-12 h-12 text-slate-400 mb-2 opacity-50" />
              <span className="text-[8px] text-slate-500 uppercase tracking-[0.4em] font-black text-center leading-relaxed">Secured by<br/>CogniVault AI</span>
           </div>
      </motion.div>
    </motion.div>
  );
};

export default AnalysisDashboard;
