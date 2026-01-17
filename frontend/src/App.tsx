import { useState, useRef, useEffect } from 'react';
import WordCloud from './WordCloud';
import { analyzeArticle } from './api';
import type { WordWeight } from './api';
import './App.css';

const SAMPLE_URLS = [
  { name: 'BBC', url: 'https://www.bbc.com/news' },
  { name: 'Guardian', url: 'https://www.theguardian.com/technology' },
  { name: 'CNN', url: 'https://www.cnn.com/business/tech' },
  { name: 'TechCrunch', url: 'https://techcrunch.com' },
  { name: 'The Verge', url: 'https://www.theverge.com' },
];

function App() {
  const [url, setUrl] = useState(SAMPLE_URLS[0].url);
  const [words, setWords] = useState<WordWeight[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState('');
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [wasMusicPlaying, setWasMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Control music playback
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = musicPlaying ? 1 : 0.5; // reduce volume if paused while reading
      if (musicPlaying) audioRef.current.play();
      else audioRef.current.pause();
    }
  }, [musicPlaying]);

  const handlePlaySummary = () => {
    if ('speechSynthesis' in window) {
      if (isReading) {
        window.speechSynthesis.cancel();
        setIsReading(false);

        // Resume music if it was playing before reading
        if (wasMusicPlaying && audioRef.current) {
          audioRef.current.play();
        }
      } else {
        // Pause music immediately when reading starts
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
          setWasMusicPlaying(true);
        } else {
          setWasMusicPlaying(false);
        }

        const utterance = new SpeechSynthesisUtterance(summary);
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 1;

        utterance.onend = () => {
          setIsReading(false);
          if (wasMusicPlaying && audioRef.current) {
            audioRef.current.play();
          }
        };

        utterance.onerror = () => {
          setIsReading(false);
          if (wasMusicPlaying && audioRef.current) {
            audioRef.current.play();
          }
        };

        window.speechSynthesis.speak(utterance);
        setIsReading(true);
      }
    } else {
      alert('Text-to-speech is not supported in your browser.');
    }
  };

  const handleAnalyze = async () => {
    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }

    setLoading(true);
    setError('');
    setWords([]);
    setSummary('');

    try {
      const result = await analyzeArticle(url);
      setWords(result.words);
      setSummary(result.article_summary);
    } catch (err) {
      setError('Failed to analyze article. Please check the URL and try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>3D Word Cloud</h1>
        <p>Visualize article topics in 3D space</p>
      </header>

      <div className="controls">
        <div className="url-input-group">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter article URL"
            className="url-input"
            disabled={loading}
          />
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="analyze-btn"
          >
            {loading ? 'Analyzing...' : 'Analyze'}
          </button>
        </div>

        <div className="sample-urls">
          <span>Try these:</span>
          <div className="sample-buttons">
            {SAMPLE_URLS.map((sample, i) => (
              <button
                key={i}
                onClick={() => setUrl(sample.url)}
                className="sample-btn"
                disabled={loading}
              >
                {sample.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {summary && (
        <div className="summary">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.5rem',
            }}
          >
            <strong>Article Summary:</strong>
            <button
              onClick={handlePlaySummary}
              className="play-summary-btn"
              title={isReading ? 'Stop reading' : 'Play summary'}
              style={{
                background:
                  'linear-gradient(135deg, #6a00f4, #00f7ff, #00ff7f)',
                color: 'white',
                fontWeight: 'bold',
                border: 'none',
                borderRadius: '12px',
                padding: '0.5rem 1rem',
                cursor: 'pointer',
                boxShadow:
                  '0 4px 10px rgba(106, 0, 244, 0.4), 0 2px 5px rgba(0, 255, 191, 0.3)',
                transition: 'transform 0.2s, box-shadow 0.3s',
              }}
              onMouseEnter={(e) => {
                const btn = e.currentTarget;
                btn.style.transform = 'scale(1.05)';
                btn.style.boxShadow =
                  '0 6px 15px rgba(106, 0, 244, 0.6), 0 3px 10px rgba(0, 255, 191, 0.5)';
              }}
              onMouseLeave={(e) => {
                const btn = e.currentTarget;
                btn.style.transform = 'scale(1)';
                btn.style.boxShadow =
                  '0 4px 10px rgba(106, 0, 244, 0.4), 0 2px 5px rgba(0, 255, 191, 0.3)';
              }}
            >
              {isReading ? '⏸️' : '▶️'}
            </button>
          </div>
          {summary}
        </div>
      )}

      {words.length > 0 && (
        <div className="visualization">
          <WordCloud words={words} articleUrl={url} />
          <p className="hint">
            Drag to rotate • Scroll to zoom • {words.length} topics found
          </p>
        </div>
      )}

      <audio
        ref={audioRef}
        loop
        src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3"
      />

      <button
        className="music-toggle"
        onClick={() => setMusicPlaying(!musicPlaying)}
        title={musicPlaying ? 'Music On' : 'Music Off'}
        style={{
          background:
            'linear-gradient(135deg, #6a00f4, #00f7ff, #00ff7f, rgba(255,192,203,0.6))',
          color: 'white',
          fontWeight: 'bold',
          border: 'none',
          borderRadius: '50%',
          width: '3rem',
          height: '3rem',
          cursor: 'pointer',
          boxShadow:
            '0 4px 15px rgba(106, 0, 244, 0.4), 0 2px 10px rgba(0, 255, 191, 0.3), 0 0 10px rgba(255,192,203,0.4)',
          fontSize: '1.5rem',
          transition: 'transform 0.2s, box-shadow 0.3s',
        }}
        onMouseEnter={(e) => {
          const btn = e.currentTarget;
          btn.style.transform = 'scale(1.1)';
          btn.style.boxShadow =
            '0 6px 20px rgba(106, 0, 244, 0.6), 0 3px 15px rgba(0, 255, 191, 0.5), 0 0 15px rgba(255,192,203,0.6)';
        }}
        onMouseLeave={(e) => {
          const btn = e.currentTarget;
          btn.style.transform = 'scale(1)';
          btn.style.boxShadow =
            '0 4px 15px rgba(106, 0, 244, 0.4), 0 2px 10px rgba(0, 255, 191, 0.3), 0 0 10px rgba(255,192,203,0.4)';
        }}
      >
        {musicPlaying ? '🎵' : '🔇'}
      </button>
    </div>
  );
}

export default App;
