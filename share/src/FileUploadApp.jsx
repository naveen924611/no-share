import React, { useState } from 'react';
import { Upload, Download, Copy, Check, FileText, Image, Film, Music, Archive, AlertCircle } from 'lucide-react';

// const API_BASE = 'http://localhost:4000';
const API_BASE = 'http://43.204.149.222:4000';

const FileUploadApp = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [downloadCode, setDownloadCode] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const getFileIcon = (filename) => {
    const ext = filename?.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext)) return <Image className="w-5 h-5" />;
    if (['mp4', 'avi', 'mov', 'mkv'].includes(ext)) return <Film className="w-5 h-5" />;
    if (['mp3', 'wav', 'flac', 'aac'].includes(ext)) return <Music className="w-5 h-5" />;
    if (['zip', 'rar', '7z', 'tar'].includes(ext)) return <Archive className="w-5 h-5" />;
    return <FileText className="w-5 h-5" />;
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setError('');
    setUploadResult(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    setFile(droppedFile);
    setError('');
    setUploadResult(null);
  };

  const uploadFile = async () => {
    if (!file) return;

    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (response.ok) {
        setUploadResult(result);
      } else {
        setError(result.error || 'Upload failed');
      }
    } catch (err) {
      setError('Network error. Make sure the server is running on port 4000.');
    } finally {
      setUploading(false);
    }
  };

  const downloadFile = async () => {
    if (!downloadCode.trim()) return;

    setDownloading(true);
    setError('');
    setDownloadUrl('');

    try {
      const response = await fetch(`${API_BASE}/download/${downloadCode.trim()}`);
      const result = await response.json();

      if (response.ok) {
        setDownloadUrl(result.url);
        // Auto-download the file
        const link = document.createElement('a');
        link.href = result.url;
        link.download = '';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        setError(result.error || 'Download failed');
      }
    } catch (err) {
      setError('Network error. Make sure the server is running on port 4000.');
    } finally {
      setDownloading(false);
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">File Share</h1>
          <p className="text-gray-600">Upload files and share them with generated codes</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
              <Upload className="w-6 h-6 mr-2 text-blue-600" />
              Upload File
            </h2>

            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                file ? 'border-green-300 bg-green-50' : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
              }`}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              {file ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-center text-green-600">
                    {getFileIcon(file.name)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{file.name}</p>
                    <p className="text-sm text-gray-600">{formatFileSize(file.size)}</p>
                  </div>
                  <button
                    onClick={() => setFile(null)}
                    className="text-sm text-red-600 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div>
                  <Upload className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                  <p className="text-gray-600 mb-2">Drag and drop a file here, or</p>
                  <label className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-700 transition-colors">
                    Choose File
                    <input
                      type="file"
                      className="hidden"
                      onChange={handleFileSelect}
                    />
                  </label>
                </div>
              )}
            </div>

            <button
              onClick={uploadFile}
              disabled={!file || uploading}
              className="w-full mt-4 bg-blue-600 text-white py-3 px-6 rounded-xl font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5 mr-2" />
                  Upload File
                </>
              )}
            </button>

            {uploadResult && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
                <p className="text-green-800 font-medium mb-2">Upload Successful!</p>
                <div className="flex items-center space-x-2">
                  <code className="bg-white px-3 py-1 rounded border text-lg font-mono font-bold text-green-700">
                    {uploadResult.code}
                  </code>
                  <button
                    onClick={() => copyToClipboard(uploadResult.code)}
                    className="p-1 hover:bg-green-100 rounded transition-colors"
                    title="Copy code"
                  >
                    {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4 text-green-600" />}
                  </button>
                </div>
                <p className="text-sm text-green-700 mt-2">Share this code to allow others to download the file</p>
              </div>
            )}
          </div>

          {/* Download Section */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
              <Download className="w-6 h-6 mr-2 text-green-600" />
              Download File
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter Download Code
                </label>
                <input
                  type="text"
                  value={downloadCode}
                  onChange={(e) => setDownloadCode(e.target.value.toUpperCase())}
                  placeholder="Enter 6-character code"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 font-mono text-lg tracking-wider"
                  maxLength="6"
                />
              </div>

              <button
                onClick={downloadFile}
                disabled={!downloadCode.trim() || downloading}
                className="w-full bg-green-600 text-white py-3 px-6 rounded-xl font-medium hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                {downloading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                    Downloading...
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5 mr-2" />
                    Download File
                  </>
                )}
              </button>

              {downloadUrl && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                  <p className="text-green-800 font-medium mb-2">Download Ready!</p>
                  <p className="text-sm text-green-700">File download should start automatically</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center">
            <AlertCircle className="w-5 h-5 text-red-600 mr-2 flex-shrink-0" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        <div className="mt-8 text-center">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">How it works</h3>
            <div className="grid md:grid-cols-3 gap-4 text-sm text-gray-600">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-2">
                  <Upload className="w-5 h-5 text-blue-600" />
                </div>
                <p><strong>1. Upload</strong><br />Select and upload your file</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mb-2">
                  <Copy className="w-5 h-5 text-green-600" />
                </div>
                <p><strong>2. Share</strong><br />Get a 6-character code</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mb-2">
                  <Download className="w-5 h-5 text-purple-600" />
                </div>
                <p><strong>3. Download</strong><br />Others use the code to download</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileUploadApp;