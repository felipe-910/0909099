import React, { useState, useEffect } from 'react';

interface DialogBoxProps {
  text: string;
  onComplete: () => void;
  typingSpeed?: number;
}

const DialogBox: React.FC<DialogBoxProps> = ({ text, onComplete, typingSpeed = 40 }) => {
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
    }, typingSpeed);
    return () => clearInterval(interval);
  }, [text, typingSpeed]);

  const handleClick = () => {
    if (!isComplete) {
      setDisplayedText(text);
      setIsComplete(true);
    } else {
      onComplete();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-start pt-10 bg-background cursor-pointer"
      onClick={handleClick}
    >
      <div className="dialog-box">
        {displayedText}
      </div>
      {isComplete && (
        <p className="mt-6 text-sm text-muted-foreground animate-pulse-slow">
          Clique para avançar
        </p>
      )}
    </div>
  );
};

export default DialogBox;
