import React, { useState, useEffect } from 'react';

interface InGameDialogProps {
  text: string;
  color?: string;
  onComplete: () => void;
}

const InGameDialog: React.FC<InGameDialogProps> = ({ text, color, onComplete }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    setDisplayedText('');
    setIsComplete(false);
    let index = 0;
    const interval = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.slice(0, index + 1));
        index++;
      } else {
        setIsComplete(true);
        clearInterval(interval);
      }
    }, 30);
    return () => clearInterval(interval);
  }, [text]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isComplete) {
      setDisplayedText(text);
      setIsComplete(true);
    } else {
      onComplete();
    }
  };

  return (
    <div
      className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 cursor-pointer"
      onClick={handleClick}
    >
      <div className="dialog-box" style={{ width: '500px', fontSize: '1rem', color: color || 'white' }}>
        {displayedText}
      </div>
      {isComplete && (
        <p className="mt-2 text-xs text-muted-foreground animate-pulse-slow text-center">
          Clique para avançar
        </p>
      )}
    </div>
  );
};

export default InGameDialog;
