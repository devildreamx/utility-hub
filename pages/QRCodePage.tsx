import React, { useState, useEffect, useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Html5Qrcode, Html5QrcodeError, Html5QrcodeResult } from 'html5-qrcode';
import { Camera, Download, Share2, ScanLine } from 'lucide-react';

const QRScanner: React.FC<{ onScanSuccess: (decodedText: string) => void; onScanError: (errorMessage: string) => void; onStop: () => void; }> = ({ onScanSuccess, onScanError, onStop }) => {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const readerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (readerRef.current) {
        const html5QrCode = new Html5Qrcode(readerRef.current.id);
        scannerRef.current = html5QrCode;
        
        const successCallback = (decodedText: string, result: Html5QrcodeResult) => {
            onScanSuccess(decodedText);
            stopScanner();
        };

        const errorCallback = (errorMessage: string, error: Html5QrcodeError) => {
            // onScanError is not used to avoid spamming errors
        };

        Html5Qrcode.getCameras().then(cameras => {
            if (cameras && cameras.length) {
                html5QrCode.start(
                    { facingMode: "environment" },
                    { fps: 10, qrbox: { width: 250, height: 250 } },
                    successCallback,
                    errorCallback
                ).catch(err => {
                    onScanError("Failed to start scanner: " + err);
                });
            } else {
                onScanError("No cameras found.");
            }
        }).catch(err => {
            onScanError("Error getting cameras: " + err);
        });
    }

    const stopScanner = () => {
        if (scannerRef.current?.isScanning) {
            scannerRef.current.stop().then(onStop).catch(err => console.error("Failed to stop scanner", err));
        } else {
            onStop();
        }
    };
    
    return () => {
       stopScanner();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div id="qr-reader" ref={readerRef} className="w-full rounded-lg overflow-hidden border-2 border-primary"></div>;
};


const QRCodePage: React.FC = () => {
  const [text, setText] = useState('https://react.dev');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState('');
  const [error, setError] = useState('');
  const qrCodeRef = useRef<HTMLDivElement>(null);

  const handleSave = () => {
    const canvas = qrCodeRef.current?.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'qrcode.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  };

  const handleShare = async () => {
    const canvas = qrCodeRef.current?.querySelector('canvas');
    if (canvas && navigator.share) {
      canvas.toBlob(async (blob) => {
        if (blob) {
          try {
            await navigator.share({
              files: [new File([blob], 'qrcode.png', { type: 'image/png' })],
              title: 'QR Code',
              text: 'Check out this QR Code',
            });
          } catch (err) {
            console.error('Share failed:', err);
          }
        }
      });
    } else {
        alert('Share not supported on this browser.');
    }
  };

  const handleScanSuccess = (decodedText: string) => {
    setScanResult(decodedText);
    setText(decodedText);
    setIsScanning(false);
    setError('');
  };

  const handleScanError = (errorMessage: string) => {
    setError(errorMessage);
    setIsScanning(false);
  };
  
  const handleScanStop = () => {
    setIsScanning(false);
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="w-full max-w-md bg-b2 dark:bg-dark-b2 p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4 text-center">QR Code Generator</h2>
        <div className="flex flex-col items-center p-4 bg-white rounded-lg" ref={qrCodeRef}>
          <QRCodeCanvas value={text} size={200} level="H" />
        </div>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter text or URL"
          className="w-full mt-4 p-3 bg-b1 dark:bg-dark-b1 border border-b3 dark:border-dark-b3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <div className="flex justify-center gap-4 mt-4">
          <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-b3 dark:bg-dark-b3 rounded-lg hover:bg-opacity-80 transition-opacity">
            <Download size={20} /> Save
          </button>
          <button onClick={handleShare} className="flex items-center gap-2 px-4 py-2 bg-b3 dark:bg-dark-b3 rounded-lg hover:bg-opacity-80 transition-opacity">
            <Share2 size={20} /> Share
          </button>
        </div>
      </div>

      <div className="w-full max-w-md bg-b2 dark:bg-dark-b2 p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4 text-center">QR Code Scanner</h2>
        {isScanning ? (
          <QRScanner onScanSuccess={handleScanSuccess} onScanError={handleScanError} onStop={handleScanStop} />
        ) : (
          <button onClick={() => { setIsScanning(true); setScanResult(''); setError(''); }} className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-white font-bold rounded-lg hover:bg-primary-focus transition-colors">
            <Camera size={20} /> Start Scanning
          </button>
        )}
        {error && <p className="text-red-500 mt-2 text-center">{error}</p>}
        {scanResult && (
          <div className="mt-4 p-3 bg-green-100 dark:bg-green-900 border border-green-400 rounded-lg text-center">
            <p className="font-semibold">Scan Result:</p>
            <a href={scanResult} target="_blank" rel="noopener noreferrer" className="text-green-700 dark:text-green-300 break-all underline">{scanResult}</a>
          </div>
        )}
      </div>
    </div>
  );
};

export default QRCodePage;