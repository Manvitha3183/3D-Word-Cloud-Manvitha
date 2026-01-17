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
  const [preview, setPreview] = useState('');
  const [musicPlaying, setMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) {
      if (musicPlaying) {
        audioRef.current.play();
      } else {
        audioRef.current.pause();
      }
    }
  }, [musicPlaying]);

  const handleAnalyze = async () => {
    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }

    setLoading(true);
    setError('');
    setWords([]);
    setPreview('');

    try {
      const result = await analyzeArticle(url);
      setWords(result.words);
      setPreview(result.article_preview);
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
          <button onClick={handleAnalyze} disabled={loading} className="analyze-btn">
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

      {preview && (
        <div className="preview">
          <strong>Article preview:</strong> {preview}
        </div>
      )}

      {words.length > 0 && (
        <div className="visualization">
          <WordCloud words={words} />
          <p className="hint">Drag to rotate • Scroll to zoom • {words.length} topics found</p>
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
      >
        {musicPlaying ? '🔊 Music On' : '🔇 Music Off'}
      </button>
    </div>
  );
}

export default App;